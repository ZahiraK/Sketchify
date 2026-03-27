<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePageRequest;
use App\Models\Page;
use App\Models\Sketchbook;
use App\Jobs\ProcessSketchbookPageJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PageController extends Controller
{
    /**
     * ─────────────────────────────────────────────────────────────────────────
     * STORAGE DISK CONFIGURATION
     * ─────────────────────────────────────────────────────────────────────────
     * Matches SketchbookController — swap to 's3' for Cloudflare R2/AWS.
     */
    private string $disk = 'public';

    // ── STORE ─────────────────────────────────────────────────────────────────
    /**
     * POST /api/artist/sketchbooks/{sketchbook}/pages
     *
     * Upload a single page image and attach it to a sketchbook.
     * Called once per page by the frontend's two-step publish flow.
     */
    public function store(StorePageRequest $request, int $sketchbookId)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)
            ->findOrFail($sketchbookId);

        // Determine next order index (append to end)
        $nextIndex = $sketchbook->pages()->max('order_index') + 1 ?? 0;

        // Store the original image
        $path = $request->file('image')->store(
            "sketchbooks/{$sketchbook->user_id}/pages/{$sketchbookId}",
            $this->disk
        );
        $imageUrl = Storage::disk($this->disk)->url($path);

        $page = Page::create([
            'sketchbook_id'       => $sketchbook->id,
            'order_index'         => $request->input('order_index', $nextIndex),
            'is_starred'          => $request->boolean('is_starred', false),
            'image_url_original'  => $imageUrl,
            'image_url_processed' => null,       // AI pipeline fills this later
            'image_url_thumbnail' => null,       // Queue job fills this later
            'ai_status'           => 'pending',
            'is_preview_ready'    => false,
            'is_visible'          => true,
        ]);

        // Dispatch background AI processing and tag generation
        ProcessSketchbookPageJob::dispatch($page);

        return response()->json([
            'message' => 'Page uploaded.',
            'page'    => $this->formatPage($page),
        ], 201);
    }

    // ── REORDER ───────────────────────────────────────────────────────────────
    /**
     * PATCH /api/artist/sketchbooks/{sketchbook}/pages/reorder
     *
     * Body: { "page_ids": [5, 2, 8, 1, ...] }
     * Updates order_index for each page to match the given array position.
     */
    public function reorder(Request $request, int $sketchbookId)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)
            ->findOrFail($sketchbookId);

        $request->validate([
            'page_ids'   => 'required|array',
            'page_ids.*' => 'integer',
        ]);

        $pageIds = $request->input('page_ids');

        // Bulk-update order_index —  validate each page belongs to this sketchbook
        $sketchbookPageIds = $sketchbook->pages()->pluck('id')->toArray();

        foreach ($pageIds as $newIndex => $pageId) {
            if (!in_array($pageId, $sketchbookPageIds)) continue;

            Page::where('id', $pageId)->update(['order_index' => $newIndex]);
        }

        return response()->json(['message' => 'Pages reordered.']);
    }

    // ── DESTROY ───────────────────────────────────────────────────────────────
    /**
     * DELETE /api/artist/sketchbooks/{sketchbook}/pages/{page}
     *
     * Deletes a single page and its image files from storage.
     */
    public function destroy(Request $request, int $sketchbookId, int $pageId)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)
            ->findOrFail($sketchbookId);

        $page = Page::where('sketchbook_id', $sketchbook->id)
            ->findOrFail($pageId);

        // Delete all image variants from disk
        foreach (['image_url_original', 'image_url_processed', 'image_url_thumbnail'] as $field) {
            if ($page->$field) {
                $filePath = str_replace(
                    Storage::disk($this->disk)->url(''),
                    '',
                    $page->$field
                );
                Storage::disk($this->disk)->delete($filePath);
            }
        }

        $page->delete();

        return response()->json(['message' => 'Page deleted.']);
    }

    // ── FORMAT HELPER ─────────────────────────────────────────────────────────
    private function formatPage(Page $page): array
    {
        return [
            'id'          => $page->id,
            'order_index' => $page->order_index,
            'is_starred'  => $page->is_starred,
            'ai_status'   => $page->ai_status,
            'thumbnail'   => $page->image_url_thumbnail ?? $page->image_url_original,
            'display'     => $page->display_image,
        ];
    }
}
