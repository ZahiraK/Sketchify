<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sketchbook;
use App\Models\Page;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    /**
     * GET /api/artist/search?q=pen+drawing
     *
     * Searches across:
     *   - sketchbooks (title, description, technique_tags)
     *   - pages (order_index within a sketchbook)
     *
     * Returns grouped results:
     * {
     *   "sketchbooks": [...],
     *   "pages": [...],
     *   "total": 5
     * }
     */
    public function search(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:1|max:100',
        ]);

        $query = trim($request->q);
        $user  = $request->user();

        // ── Sketchbooks ───────────────────────────────────────────────────────
        $sketchbooks = Sketchbook::where('user_id', $user->id)
            ->where('is_archived', false)
            ->where(function ($q) use ($query) {
                $q->where('title', 'LIKE', "%{$query}%")
                  ->orWhere('description', 'LIKE', "%{$query}%")
                  ->orWhereJsonContains('technique_tags', $query);
            })
            ->withCount('pages')
            ->orderByRaw('
                CASE
                    WHEN title LIKE ? THEN 1
                    WHEN title LIKE ? THEN 2
                    ELSE 3
                END
            ', ["{$query}%", "%{$query}%"])
            ->limit(5)
            ->get()
            ->map(fn($s) => [
                'id'         => $s->id,
                'type'       => 'sketchbook',
                'title'      => $s->title,
                'category'   => $s->category,
                'page_count' => $s->pages_count,
                'cover'      => [
                    'image' => $s->cover_image_url,
                    'color' => $s->cover_color ?? '#3B82F6',
                ],
                'url' => "/artist/sketchbooks/{$s->id}",
            ]);

        // ── Pages ─────────────────────────────────────────────────────────────
        // Search pages by their parent sketchbook title + order index
        // e.g. searching "pen" finds pages inside "Pen Drawing Sketchbook"
        $pages = Page::whereHas('sketchbook', function ($q) use ($user, $query) {
                $q->where('user_id', $user->id)
                  ->where('is_archived', false)
                  ->where('title', 'LIKE', "%{$query}%");
            })
            ->where('is_visible', true)
            ->with('sketchbook:id,title,cover_image_url,cover_color')
            ->limit(5)
            ->get()
            ->map(fn($p) => [
                'id'               => $p->id,
                'type'             => 'page',
                'order_index'      => $p->order_index,
                'thumbnail'        => $p->image_url_thumbnail ?? $p->image_url_original,
                'sketchbook_id'    => $p->sketchbook_id,
                'sketchbook_title' => $p->sketchbook->title,
                'ai_status'        => $p->ai_status,
                'url'              => "/artist/sketchbooks/{$p->sketchbook_id}",
            ]);

        $total = $sketchbooks->count() + $pages->count();

        return response()->json([
            'query'       => $query,
            'sketchbooks' => $sketchbooks,
            'pages'       => $pages,
            'total'       => $total,
        ]);
    }

    /**
     * GET /api/search?q=term
     * Global search returning artists and sketchbooks.
     */
    public function globalSearch(Request $request)
    {
        $request->validate([
            'q' => 'required|string|min:1|max:100',
        ]);

        $query = trim($request->q);
        $user  = $request->user();

        // 1. Search Artists
        $artists = \App\Models\User::where('is_artist', true)
            ->where(function ($q) use ($query) {
                $q->where('username', 'LIKE', "%{$query}%")
                  ->orWhere('display_name', 'LIKE', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(fn($u) => [
                'id'       => $u->id,
                'username' => $u->username,
                'image'    => $u->avatar_url,
                'is_following' => $user ? $user->isFollowing($u->id) : false,
            ]);

        // 2. Search Sketchbooks
        $sketchbooksQuery = Sketchbook::where('is_archived', false)
            ->where(function ($q) use ($query) {
                $q->where('title', 'LIKE', "%{$query}%")
                  ->orWhereJsonContains('technique_tags', $query)
                  ->orWhereHas('user', function ($sub) use ($query) {
                      $sub->where('username', 'LIKE', "%{$query}%")
                          ->orWhere('display_name', 'LIKE', "%{$query}%");
                  });
                  
                if (strlen($query) > 2) {
                    $q->orWhere('description', 'LIKE', "%{$query}%");
                }
            })
            ->with(['user:id,username'])
            ->limit(8)
            ->get();

        $sketchbooks = $sketchbooksQuery->map(function ($s) use ($user) {
            /** @var \App\Models\Sketchbook $s */
            return [
                'id'    => $s->id,
                'title' => $s->title,
                'cover' => [
                    'image' => $s->cover_image_url,
                    'color' => $s->cover_color ?? '#3B82F6',
                ],
                'user' => [
                    'username' => $s->user ? $s->user->username : 'Unknown',
                ],
                'is_saved' => $user ? $s->likes()->where('user_id', $user->id)->exists() : false,
            ];
        });

        return response()->json([
            'success' => true,
            'data'    => [
                'artists'     => $artists,
                'sketchbooks' => $sketchbooks,
            ],
        ]);
    }
}