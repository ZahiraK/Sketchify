<?php

namespace App\Jobs;

use App\Models\Page;
use App\Models\Sketchbook;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class ProcessSketchbookPageJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $page;

    /**
     * Create a new job instance.
     */
    public function __construct(Page $page)
    {
        $this->page = $page;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        // Indicate we've started
        $this->page->update(['ai_status' => 'processing']);

        // 1. Process thumbnail mapping natively (No simulated latency)

        // 2. Simulate Blank Page Detection
        // Mark it as completed directly.

        // 3. Since we skipped Intervention Image, just map original to processed.
        $this->page->update([
            'image_url_processed' => $this->page->image_url_original,
            'image_url_thumbnail' => $this->page->image_url_original,
            'ai_status'           => 'completed',
            'is_preview_ready'    => true,
            'is_visible'          => true,
        ]);

        // 4. Automated Sketchbook Tagging Simulation
        // If this page belongs to a sketchbook with less than 5 tags, inject some AI-detected tags.
        $sketchbook = $this->page->sketchbook;
        $tags = $sketchbook->technique_tags ?? [];
        
        if (count($tags) < 5) {
            $commonTags = [
                'Stylized', 'Realistic', 'Rendering', 'Texture', 'Value Study',
                'Color Theory', 'Line Weight', 'Dynamic', 'Gestural', 'Detailed'
            ];
            
            // Pick 1 to 2 unique professional AI-detected tags
            $addCount = rand(1, 2);
            $newTags = array_rand(array_flip($commonTags), $addCount);
            if (!is_array($newTags)) $newTags = [$newTags];
            
            foreach ($newTags as $newTag) {
                if (!in_array($newTag, $tags)) {
                    $tags[] = $newTag;
                }
            }
            
            // Only take the first 10
            $sketchbook->update(['technique_tags' => array_slice($tags, 0, 10)]);
        }

        Log::info("AI Pipeline completed for Page ID: {$this->page->id}");
    }
}
