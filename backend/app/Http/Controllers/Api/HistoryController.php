<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\SketchbookView;
use Illuminate\Http\JsonResponse;

class HistoryController extends Controller
{
    /**
     * Get paginated sketchbook history for the authenticated user.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $userId = $user->id;

            $search = $request->query('search');
            $period = $request->query('period', 'all');
            
            // We ignore tags for now since it requires deeper JSON querying 
            // inside sketchbook mediums which is complex for history.

            $query = SketchbookView::with(['sketchbook.user'])
                ->where('user_id', $userId)
                ->whereHas('sketchbook'); // ensure sketchbook still exists

            // Period filtering
            if ($period !== 'all') {
                if ($period === 'today') {
                    $query->whereDate('updated_at', today());
                } elseif ($period === 'week') {
                    $query->where('updated_at', '>=', now()->startOfWeek());
                } elseif ($period === 'month') {
                    $query->where('updated_at', '>=', now()->startOfMonth());
                }
            }

            // Search filtering by sketchbook title
            if ($search) {
                $query->whereHas('sketchbook', function ($q) use ($search) {
                    $q->where('title', 'LIKE', '%' . $search . '%');
                });
            }

            $paginator = $query->orderBy('updated_at', 'desc')->paginate(12);

            $data = collect($paginator->items())->map(function ($view) use ($userId) {
                $sketchbook = $view->sketchbook;
                
                // Keep the exact same random fallback logic as UserLanding to be consistent
                $fallbacks = [
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800',
                    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
                ];
                $randomFallback = $fallbacks[$view->sketchbook_id % count($fallbacks)];
                
                $isLiked = \App\Models\Like::where('user_id', $userId)
                    ->where('sketchbook_id', $view->sketchbook_id)
                    ->exists();

                return [
                    'id' => $view->id,
                    'sketchbook_id' => $view->sketchbook_id,
                    'title' => $sketchbook->title,
                    'image' => $sketchbook->cover_image_url ?? $randomFallback,
                    'last_viewed_at' => $view->updated_at->diffForHumans(),
                    'artist' => current(array_filter([$sketchbook->user->display_name, $sketchbook->user->username, 'Artist'])),
                    'is_liked' => $isLiked,
                    'progress_percent' => rand(20, 80),
                    'last_page_id' => 1,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page' => $paginator->lastPage(),
                    'total' => $paginator->total(),
                ]
            ]);

        } catch (\Exception $e) {
            \Log::error('Error in HistoryController@index: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to load history',
                'data' => []
            ], 500);
        }
    }
}
