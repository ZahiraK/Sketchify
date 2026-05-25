<?php

namespace App\Jobs;

use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Mail\PurchaseConfirmed;
use App\Mail\SaleMade;
use App\Services\Marketplace\DownloadAssetResolver;
use App\Services\Marketplace\LicensePdfBuilder;
use App\Services\Marketplace\SketchbookPdfBuilder;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use ZipArchive;

class GenerateDownloadJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries   = 3;
    public int $timeout = 300;

    public function __construct(
        private readonly Purchase|Sketchbook $subject
    ) {}

    public function handle(): void
    {
        if ($this->subject instanceof Sketchbook) {
            $this->generateFiles($this->subject);
            return;
        }

        /** @var Purchase $purchase */
        $purchase   = $this->subject->loadMissing(['sketchbook.pages', 'sketchbook.user', 'buyer', 'artist']);
        $sketchbook = $purchase->sketchbook;
        $buyer      = $purchase->buyer;
        $artist     = $purchase->artist;

        $this->generateFiles($sketchbook);
        $this->generateLicense($purchase);

        try {
            Mail::to($buyer->email)->send(new PurchaseConfirmed($purchase, $sketchbook));
            Mail::to($artist->email)->send(new SaleMade($purchase, $sketchbook, $buyer));
        } catch (\Throwable $e) {
            Log::warning('Purchase emails failed after file generation', [
                'purchase_id' => $purchase->id,
                'error'         => $e->getMessage(),
            ]);
        }

        Log::info('GenerateDownloadJob complete', [
            'purchase_id' => $purchase->id,
            'sketchbook'  => $sketchbook->title,
        ]);
    }

    public static function isValidPdfFile(string $path): bool
    {
        if (!is_file($path) || filesize($path) < 100) {
            return false;
        }

        $head = file_get_contents($path, false, null, 0, 32);

        return is_string($head)
            && str_starts_with($head, '%PDF-')
            && !str_contains($head, 'placeholder');
    }

    public static function licenseRelativePath(Purchase $purchase): string
    {
        return "downloads/{$purchase->sketchbook_id}/licenses/{$purchase->id}.pdf";
    }

    public static function licenseExists(Purchase $purchase): bool
    {
        $path = self::licenseRelativePath($purchase);

        if (!Storage::disk('local')->exists($path)) {
            return false;
        }

        $absolute = Storage::disk('local')->path($path);

        if (!self::isValidPdfFile($absolute)) {
            return false;
        }

        $body = file_get_contents($absolute);

        return is_string($body)
            && str_contains($body, 'Certificate of License')
            && str_contains($body, '(Verify at sketchify.com) Tj');
    }

    private function generateLicense(Purchase $purchase): void
    {
        $relativePath = self::licenseRelativePath($purchase);
        $absolutePath = Storage::disk('local')->path($relativePath);
        $dir = dirname($absolutePath);

        if (!is_dir($dir)) {
            Storage::disk('local')->makeDirectory($dir);
        }

        $builder = new LicensePdfBuilder();
        $built = $builder->build($purchase, $absolutePath);

        if (!$built || !self::isValidPdfFile($absolutePath)) {
            Log::warning('License PDF generation failed', [
                'purchase_id' => $purchase->id,
            ]);
        }
    }

    private function generateFiles(Sketchbook $sketchbook): void
    {
        $sketchbook->loadMissing(['pages', 'user']);
        $pages    = $sketchbook->pages()->orderBy('order_index')->get();
        $basePath = "downloads/{$sketchbook->id}";
        $resolver = new DownloadAssetResolver();

        Storage::disk('local')->makeDirectory($basePath);

        $this->generateZip($pages, $basePath, $sketchbook->title, $resolver);
        $this->generatePdf($pages, $basePath, $sketchbook, $resolver);
    }

    private function generateZip($pages, string $basePath, string $title, DownloadAssetResolver $resolver): void
    {
        $zipPath = Storage::disk('local')->path("{$basePath}/zip.zip");
        $zip     = new ZipArchive();

        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            Log::error('Failed to create ZIP', ['path' => $zipPath]);
            return;
        }

        $added = 0;
        foreach ($pages as $i => $page) {
            $imgPath = $resolver->resolve($page->image_url_original);
            if ($imgPath && file_exists($imgPath)) {
                $ext = pathinfo($imgPath, PATHINFO_EXTENSION) ?: 'jpg';
                $zip->addFile($imgPath, sprintf('page_%03d.%s', $i + 1, $ext));
                $added++;
            }
        }

        if ($added === 0) {
            $zip->addFromString('readme.txt', "No page images were available for \"{$title}\".");
        }

        $zip->close();
    }

    private function generatePdf($pages, string $basePath, Sketchbook $sketchbook, DownloadAssetResolver $resolver): void
    {
        $pdfPath = Storage::disk('local')->path("{$basePath}/pdf.pdf");
        $imagePaths = [];

        foreach ($pages as $page) {
            $local = $resolver->resolve($page->image_url_original);
            if ($local) {
                $imagePaths[] = $local;
            }
        }

        $title  = $sketchbook->title;
        $artist = $sketchbook->user->display_name ?? $sketchbook->user->username ?? '';

        $builder = new SketchbookPdfBuilder();
        $built   = $builder->build($imagePaths, $pdfPath, $title, $artist);

        if (!$built || !self::isValidPdfFile($pdfPath)) {
            if (class_exists('\Dompdf\Dompdf')) {
                $this->generatePdfWithDompdf($pages, $pdfPath, $sketchbook, $resolver);
                return;
            }

            Log::warning('PDF generation fallback used', ['sketchbook_id' => $sketchbook->id]);
            $builder->buildTextPdf(
                $pdfPath,
                $title,
                $artist,
                $imagePaths === []
                    ? 'This sketchbook has no downloadable page images yet.'
                    : 'Some images could not be embedded. Please download the ZIP for full files.'
            );
        }
    }

    private function generatePdfWithDompdf($pages, string $pdfPath, Sketchbook $sketchbook, DownloadAssetResolver $resolver): void
    {
        $pageHtml = '';
        foreach ($pages as $page) {
            $local = $resolver->resolve($page->image_url_original);
            if (!$local || !is_readable($local)) {
                continue;
            }
            $mime = mime_content_type($local) ?: 'image/jpeg';
            $b64  = base64_encode(file_get_contents($local));
            $src  = "data:{$mime};base64,{$b64}";
            $pageHtml .= <<<HTML
            <div style="page-break-after:always;margin:0;padding:0;width:100%;height:100vh;display:flex;align-items:center;justify-content:center;background:#f5f0ea">
                <img src="{$src}" style="max-width:100%;max-height:100%;object-fit:contain" />
            </div>
            HTML;
        }

        $title  = htmlspecialchars($sketchbook->title);
        $artist = htmlspecialchars($sketchbook->user->display_name ?? $sketchbook->user->username ?? '');

        $html = <<<HTML
        <!DOCTYPE html><html><head><meta charset="UTF-8"><title>{$title}</title></head><body>
        <div style="page-break-after:always;text-align:center;padding:120px 40px;background:#1a1a2e;color:#fff">
            <h1>{$title}</h1><p>by {$artist}</p>
        </div>
        {$pageHtml}
        </body></html>
        HTML;

        $dompdf = new \Dompdf\Dompdf();
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'landscape');
        $dompdf->render();
        file_put_contents($pdfPath, $dompdf->output());
    }
}
