<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sketchbook;
use App\Models\SketchbookView;
use App\Support\LandingCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class SketchbookViewController extends Controller
{
    /**
     * Record reading progress for the authenticated user.
     */
    public function recordProgress(Request $request, int $sketchbookId)
    {
        $request->validate([
            'page_id' => 'required|integer',
        ]);

        $viewer = Auth::user();
        $sketchbook = Sketchbook::withCount('pages')->findOrFail($sketchbookId);

        if (!$this->viewerCanAccess($viewer->id, $sketchbook)) {
            return response()->json([
                'success' => false,
                'message' => 'Sketchbook not accessible.',
            ], 403);
        }

        $pageId = (int) $request->page_id;
        $pageExists = $sketchbook->pages()->where('id', $pageId)->where('is_visible', true)->exists();
        if (!$pageExists) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid page.',
            ], 422);
        }

        SketchbookView::updateOrCreate(
            [
                'user_id' => $viewer->id,
                'sketchbook_id' => $sketchbook->id,
            ],
            [
                'last_page_id' => $pageId,
            ]
        );

        LandingCache::forget($viewer->id);

        return response()->json(['success' => true]);
    }

    private function viewerCanAccess(int $viewerId, Sketchbook $sketchbook): bool
    {
        if ($sketchbook->is_archived) {
            return $sketchbook->user_id === $viewerId;
        }

        if ($sketchbook->visibility === 'public') {
            return true;
        }

        return $sketchbook->user_id === $viewerId;
    }
}
