<?php

namespace App\Jobs;

use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Mail\PurchaseConfirmed;
use App\Mail\SaleMade;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use ZipArchive;

class GenerateDownloadJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries   = 3;
    public int $timeout = 300; // 5 min for large sketchbooks

    public function __construct(
        private readonly Purchase|Sketchbook $subject
    ) {}

    public function handle(): void
    {
        // When dispatched with a Sketchbook (pre-listing generation), only generate files.
        // When dispatched with a Purchase (post-payment), generate files + send emails.
        if ($this->subject instanceof Sketchbook) {
            $this->generateFiles($this->subject);
            return;
        }

        /** @var Purchase $purchase */
        $purchase   = $this->subject;
        $sketchbook = $purchase->sketchbook()->with('pages')->first();
        $buyer      = $purchase->buyer;
        $artist     = $purchase->artist;

        $this->generateFiles($sketchbook);

        // Send buyer email
        Mail::to($buyer->email)->send(new PurchaseConfirmed($purchase, $sketchbook));

        // Send artist notification
        Mail::to($artist->email)->send(new SaleMade($purchase, $sketchbook, $buyer));

        Log::info('GenerateDownloadJob complete', [
            'purchase_id'  => $purchase->id,
            'sketchbook'   => $sketchbook->title,
        ]);
    }

    // ── File generation ───────────────────────────────────────────────────────
    private function generateFiles(Sketchbook $sketchbook): void
    {
        $pages    = $sketchbook->pages()->orderBy('order_index')->get();
        $basePath = "downloads/{$sketchbook->id}";

        Storage::disk('local')->makeDirectory($basePath);

        $this->generateZip($pages, $basePath, $sketchbook->title);
        $this->generatePdf($pages, $basePath, $sketchbook);
    }

    private function generateZip($pages, string $basePath, string $title): void
    {
        $zipPath = Storage::disk('local')->path("{$basePath}/zip.zip");
        $zip     = new ZipArchive();

        if ($zip->open($zipPath, ZipArchive::CREATE | ZipArchive::OVERWRITE) !== true) {
            Log::error('Failed to create ZIP', ['path' => $zipPath]);
            return;
        }

        foreach ($pages as $i => $page) {
            $imgPath = $this->resolveLocalPath($page->image_url_original);
            if ($imgPath && file_exists($imgPath)) {
                $ext = pathinfo($imgPath, PATHINFO_EXTENSION) ?: 'jpg';
                $zip->addFile($imgPath, sprintf('page_%03d.%s', $i + 1, $ext));
            }
        }

        $zip->close();
    }

    private function generatePdf($pages, string $basePath, Sketchbook $sketchbook): void
    {
        // Build a simple HTML document with each page as an image
        $pdfPath = Storage::disk('local')->path("{$basePath}/pdf.pdf");
        $html    = $this->buildPdfHtml($pages, $sketchbook);

        // Use Browsershot if available (headless Chrome), otherwise fall back to basic MPDF/DOMPDF
        if (class_exists('\Spatie\Browsershot\Browsershot')) {
            \Spatie\Browsershot\Browsershot::html($html)
                ->format('A4')
                ->landscape()
                ->save($pdfPath);
            return;
        }

        if (class_exists('\Dompdf\Dompdf')) {
            $dompdf = new \Dompdf\Dompdf();
            $dompdf->loadHtml($html);
            $dompdf->setPaper('A4', 'landscape');
            $dompdf->render();
            file_put_contents($pdfPath, $dompdf->output());
            return;
        }

        // No PDF library installed — write a placeholder so the download still works
        Log::warning('No PDF library installed (Browsershot or Dompdf). Writing placeholder PDF.', [
            'sketchbook_id' => $sketchbook->id,
        ]);
        file_put_contents($pdfPath, "%PDF-1.4\n%placeholder\n");
    }

    private function buildPdfHtml($pages, Sketchbook $sketchbook): string
    {
        $pageHtml = '';
        foreach ($pages as $page) {
            $src = $page->image_url_original;
            if (!str_starts_with($src, 'http')) {
                $src = 'http://127.0.0.1:8000' . $src;
            }
            $pageHtml .= <<<HTML
            <div style="page-break-after:always;margin:0;padding:0;width:100%;height:100vh;display:flex;align-items:center;justify-content:center;background:#f5f0ea">
                <img src="{$src}" style="max-width:100%;max-height:100%;object-fit:contain" />
            </div>
            HTML;
        }

        $title = htmlspecialchars($sketchbook->title);
        $artist = htmlspecialchars($sketchbook->user->display_name ?? $sketchbook->user->username);

        return <<<HTML
        <!DOCTYPE html><html><head>
        <meta charset="UTF-8">
        <title>{$title}</title>
        <style>
            *{margin:0;padding:0;box-sizing:border-box}
            body{font-family:sans-serif;background:#f5f0ea}
            .cover{page-break-after:always;width:100%;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#1a1a2e}
            .cover h1{color:#fff;font-size:36px;margin-bottom:8px}
            .cover p{color:rgba(255,255,255,.6);font-size:14px}
            .footer{position:fixed;bottom:8px;right:12px;font-size:9px;color:rgba(0,0,0,.3)}
        </style>
        </head><body>
        <div class="cover">
            <h1>{$title}</h1>
            <p>by {$artist}</p>
            <p style="margin-top:24px;font-size:11px;color:rgba(255,255,255,.4)">Downloaded from Sketchify &mdash; sketchify.com</p>
        </div>
        {$pageHtml}
        <div class="footer">sketchify.com &mdash; purchased copy, do not redistribute</div>
        </body></html>
        HTML;
    }

    private function resolveLocalPath(string $url): ?string
    {
        if (str_starts_with($url, '/storage/')) {
            return storage_path('app/public' . substr($url, 8));
        }
        if (str_contains($url, '/storage/')) {
            $path = substr($url, strpos($url, '/storage/') + 8);
            return storage_path('app/public/' . $path);
        }
        return null;
    }
}
