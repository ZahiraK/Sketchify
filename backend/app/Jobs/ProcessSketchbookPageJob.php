<?php

namespace App\Jobs;

use App\Models\Page;
use App\Models\Sketchbook;
use App\Support\ArtAiValidator;
use App\Support\SketchbookAiPipeline;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class ProcessSketchbookPageJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $page;

    public function __construct(Page $page)
    {
        $this->page = $page;
    }

    public function handle(): void
    {
        $page = Page::find($this->page->id);
        if (!$page) {
            return;
        }

        try {
            $page->update(['ai_status' => 'processing', 'ai_failure_reason' => null]);

            $page->update([
                'image_url_processed' => $page->image_url_original,
                'image_url_thumbnail' => $page->image_url_original,
                'ai_status'           => 'completed',
                'is_preview_ready'    => true,
                'is_visible'          => true,
            ]);

            $sketchbook = $page->sketchbook;
            $existingTags = $sketchbook?->technique_tags ?? [];

            if ($sketchbook && count($existingTags) < 10) {
                $this->generateTags($page, $sketchbook, $existingTags);
            }

            SketchbookAiPipeline::afterPageProcessed($page->fresh());

            Log::info("AI Pipeline completed for Page ID: {$page->id}");
        } catch (\Throwable $e) {
            Log::error("AI Pipeline failed for Page ID: {$page->id}", ['error' => $e->getMessage()]);
            SketchbookAiPipeline::markPageFailed($page->fresh(), $e->getMessage());
        }
    }

    private function generateTags(Page $page, Sketchbook $sketchbook, array $existingTags): void
    {
        try {
            $imagePath = $this->resolveLocalPath($page->image_url_original);

            if ($imagePath && file_exists($imagePath)) {
                $imageB64 = base64_encode(file_get_contents($imagePath));
            } else {
                $imageData = Http::timeout(15)->get($page->image_url_original)->body();
                $imageB64  = base64_encode($imageData);
            }

            $response = Http::timeout(30)
                ->post(ArtAiValidator::baseUrl() . '/tags', ['image_b64' => $imageB64]);

            if ($response->successful()) {
                $aiTags = $response->json('tags') ?? [];
                Log::info("AI Tags for Page {$page->id}: " . implode(', ', $aiTags));

                $merged = $existingTags;
                foreach ($aiTags as $tag) {
                    if (!in_array($tag, $merged) && count($merged) < 10) {
                        $merged[] = $tag;
                    }
                }

                $sketchbook->update(['technique_tags' => $merged]);
            } else {
                Log::warning("AI tag service returned {$response->status()} for Page {$page->id}");
                $this->fallbackTags($sketchbook, $existingTags);
            }
        } catch (\Exception $e) {
            Log::warning("AI tag service unreachable for Page {$page->id}: {$e->getMessage()}");
            $this->fallbackTags($sketchbook, $existingTags);
        }
    }

    private function resolveLocalPath(string $url): ?string
    {
        $storageUrl = Storage::disk('public')->url('');
        if (str_starts_with($url, $storageUrl)) {
            $relative = ltrim(str_replace($storageUrl, '', $url), '/');
            return storage_path("app/public/{$relative}");
        }
        return null;
    }

    private function fallbackTags(Sketchbook $sketchbook, array $existing): void
    {
        $pool = ['Sketch', 'Illustration', 'Drawing', 'Mixed Media', 'Line Art'];
        $merged = $existing;
        foreach ($pool as $tag) {
            if (!in_array($tag, $merged) && count($merged) < 10) {
                $merged[] = $tag;
                break;
            }
        }
        $sketchbook->update(['technique_tags' => $merged]);
    }
}
