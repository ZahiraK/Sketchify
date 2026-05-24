<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Like;
use App\Models\Sketchbook;
use App\Models\SketchbookView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HistoryController extends Controller
{
    /**
     * Get paginated sketchbook history (using Likes as proxy for now).
     */
    public function index(Request $request)
    {
        try {
            $userId = Auth::id();
            
            $query = SketchbookView::with(['sketchbook.user'])
                ->accessibleSketchbooks($userId)
                ->where('user_id', $userId)
                ->whereHas('sketchbook');

            // 1. Search by name
            if ($request->filled('search')) {
                $query->whereHas('sketchbook', function($q) use ($request) {
                    $q->where('title', 'like', '%' . $request->search . '%');
                });
            }

            // 2. Filter by date/period
            if ($request->filled('period') && $request->period !== 'all') {
                $now = now();
                if ($request->period === 'today') {
                    $query->whereDate('updated_at', $now->toDateString());
                } elseif ($request->period === 'week') {
                    $query->where('updated_at', '>=', $now->copy()->subWeek());
                } elseif ($request->period === 'month') {
                    $query->where('updated_at', '>=', $now->copy()->subMonth());
                }
            }

            // 3. Filter by technique tags
            if ($request->filled('tag') && $request->tag !== 'All') {
                $tag = $request->tag;
                $query->whereHas('sketchbook', function($q) use ($tag) {
                    // Use JSON_CONTAINS for MySQL compatibility
                    $q->whereRaw("JSON_CONTAINS(technique_tags, ?)", ['"' . $tag . '"'])
                      ->orWhereRaw("JSON_SEARCH(technique_tags, 'one', ?) IS NOT NULL", [$tag]);
                });
            }

            $history = $query->orderBy('updated_at', 'desc')->paginate(12);

            $sketchbookIds = collect($history->items())->pluck('sketchbook_id')->all();
            $likedSet = [];
            if (!empty($sketchbookIds)) {
                $likedSet = array_flip(
                    Like::where('user_id', $userId)
                        ->whereIn('sketchbook_id', $sketchbookIds)
                        ->pluck('sketchbook_id')
                        ->toArray()
                );
            }

            $data = collect($history->items())->map(function($view) use ($likedSet) {
                $fallbacks = [
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
                ];
                $randomFallback = $fallbacks[$view->sketchbook_id % count($fallbacks)];
                
                $isLiked = isset($likedSet[$view->sketchbook_id]);

                return [
                    'id' => $view->user_id . '-' . $view->sketchbook_id,
                    'sketchbook_id' => $view->sketchbook_id,
                    'title' => $view->sketchbook->title,
                    'image' => $view->sketchbook->cover_image_url ?? $randomFallback,
                    'last_viewed_at' => $view->updated_at?->toIso8601String() ?? null,
                    'created_at' => $view->updated_at?->toIso8601String(),
                    'technique_tags' => $view->sketchbook->technique_tags ?? [],
                    'artist' => $view->sketchbook->user ? ($view->sketchbook->user->display_name ?: $view->sketchbook->user->username) : 'Unknown Artist',
                    'artist_username' => $view->sketchbook->user?->username,
                    'is_liked' => $isLiked,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'meta' => [
                    'current_page' => $history->currentPage(),
                    'last_page' => $history->lastPage(),
                    'total' => $history->total(),
                ]
            ]);

        } catch (\Throwable $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load history: ' . $e->getMessage()
            ], 500);
        }
    }
}
