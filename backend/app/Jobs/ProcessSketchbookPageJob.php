<?php

namespace App\Jobs;

use App\Models\Page;
use App\Models\Sketchbook;
use App\Support\ArtAiValidator;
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
        $this->page->update(['ai_status' => 'processing']);

        // ── 1. Map original → processed (no image manipulation yet) ───────────
        $this->page->update([
            'image_url_processed' => $this->page->image_url_original,
            'image_url_thumbnail' => $this->page->image_url_original,
            'ai_status'           => 'completed',
            'is_preview_ready'    => true,
            'is_visible'          => true,
        ]);

        // ── 2. AI Tag Generation via Python microservice ───────────────────────
        $sketchbook = $this->page->sketchbook;
        $existingTags = $sketchbook->technique_tags ?? [];

        // Only run if the sketchbook needs more tags
        if (count($existingTags) < 10) {
            try {
                // Load the image and encode it
                $imagePath = $this->resolveLocalPath($this->page->image_url_original);

                if ($imagePath && file_exists($imagePath)) {
                    $imageB64 = base64_encode(file_get_contents($imagePath));
                } else {
                    // Try fetching via HTTP if local path not resolved
                    $imageData = Http::timeout(15)->get($this->page->image_url_original)->body();
                    $imageB64  = base64_encode($imageData);
                }

                $response = Http::timeout(30)
                    ->post(ArtAiValidator::baseUrl() . '/tags', ['image_b64' => $imageB64]);

                if ($response->successful()) {
                    $aiTags = $response->json('tags') ?? [];

                    Log::info("AI Tags for Page {$this->page->id}: " . implode(', ', $aiTags));

                    // Merge AI tags with existing (no duplicates, max 10)
                    $merged = $existingTags;
                    foreach ($aiTags as $tag) {
                        if (!in_array($tag, $merged) && count($merged) < 10) {
                            $merged[] = $tag;
                        }
                    }

                    $sketchbook->update(['technique_tags' => $merged]);
                } else {
                    Log::warning("AI tag service returned {$response->status()} for Page {$this->page->id}");
                    $this->fallbackTags($sketchbook, $existingTags);
                }
            } catch (\Exception $e) {
                Log::warning("AI tag service unreachable for Page {$this->page->id}: {$e->getMessage()}");
                $this->fallbackTags($sketchbook, $existingTags);
            }
        }

        Log::info("AI Pipeline completed for Page ID: {$this->page->id}");
    }

    /**
     * Resolve storage URL to an actual file system path.
     */
    private function resolveLocalPath(string $url): ?string
    {
        $storageUrl = Storage::disk('public')->url('');
        if (str_starts_with($url, $storageUrl)) {
            $relative = ltrim(str_replace($storageUrl, '', $url), '/');
            $fullPath = storage_path("app/public/{$relative}");
            return $fullPath;
        }
        return null;
    }

    /**
     * Minimal fallback if AI service is down — add a couple of generic tags
     * so the sketchbook isn't completely empty. These are neutral/professional.
     */
    private function fallbackTags(Sketchbook $sketchbook, array $existing): void
    {
        $pool = ['Sketch', 'Illustration', 'Drawing', 'Mixed Media', 'Line Art'];
        $merged = $existing;
        foreach ($pool as $tag) {
            if (!in_array($tag, $merged) && count($merged) < 10) {
                $merged[] = $tag;
                break; // Add only 1 fallback tag
            }
        }
        $sketchbook->update(['technique_tags' => $merged]);
    }
}
