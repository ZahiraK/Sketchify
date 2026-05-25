<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LibraryList;
use Illuminate\Http\Request;

class LibraryListController extends Controller
{
    /**
     * Get all library lists for the current user.
     */
    public function index(Request $request)
    {
        $userId = $request->user()->id;
        $sketchbookId = $request->query('sketchbook_id');

        // Auto-create default list if none exist
        if (\App\Models\LibraryList::where('user_id', $userId)->count() === 0) {
            \App\Models\LibraryList::create([
                'user_id' => $userId,
                'name' => 'My Saves',
                'is_private' => true
            ]);
        }

        $containingListIds = [];
        if ($sketchbookId) {
            $containingListIds = array_flip(
                \App\Models\LibraryListItem::where('sketchbook_id', $sketchbookId)
                    ->whereHas('libraryList', fn ($q) => $q->where('user_id', $userId))
                    ->pluck('library_list_id')
                    ->all()
            );
        }

        $lists = LibraryList::where('user_id', $userId)
            ->with(['sketchbooks' => function ($query) {
                $query->latest()->limit(4);
            }])
            ->withCount('sketchbooks')
            ->orderBy('created_at', 'desc')
            ->get();

        $data = $lists->map(function ($list) use ($containingListIds, $sketchbookId) {
            return [
                'id' => $list->id,
                'name' => $list->name,
                'is_private' => $list->is_private,
                'sketchbooks_count' => $list->sketchbooks_count,
                'contains_sketchbook' => $sketchbookId
                    ? isset($containingListIds[$list->id])
                    : false,
                'thumbnails' => $list->sketchbooks->map(function ($sb) {
                    return $sb->cover_image_url ?? $sb->cover_color ?? '#3B82F6';
                }),
                'updated_at' => $list->updated_at->diffForHumans(),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $data
        ]);
    }

    /**
     * Saved status for a sketchbook (liked and/or in custom lists).
     */
    public function savedStatus(Request $request)
    {
        $request->validate([
            'sketchbook_id' => 'required|integer|exists:sketchbooks,id',
        ]);

        $userId = $request->user()->id;
        $sketchbookId = (int) $request->sketchbook_id;

        $isLiked = \App\Models\Like::where('user_id', $userId)
            ->where('sketchbook_id', $sketchbookId)
            ->exists();

        $listIds = \App\Models\LibraryListItem::where('sketchbook_id', $sketchbookId)
            ->whereHas('libraryList', fn ($q) => $q->where('user_id', $userId))
            ->pluck('library_list_id')
            ->values()
            ->all();

        return response()->json([
            'success' => true,
            'is_liked' => $isLiked,
            'list_ids' => $listIds,
            'is_saved' => $isLiked || count($listIds) > 0,
        ]);
    }

    /**
     * Create a new custom list.
     */
    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'is_private' => 'boolean'
        ]);

        $list = LibraryList::create([
            'user_id' => $request->user()->id,
            'name' => $request->name,
            'is_private' => $request->boolean('is_private', true)
        ]);

        return response()->json([
            'success' => true,
            'message' => 'List created successfully!',
            'list' => [
                'id' => $list->id,
                'name' => $list->name,
                'is_private' => $list->is_private,
                'sketchbooks_count' => 0,
                'thumbnails' => []
            ]
        ], 201);
    }

    /**
     * Get a specific list and its sketchbooks.
     */
    public function show(Request $request, int $id)
    {
        $list = LibraryList::where('user_id', $request->user()->id)->findOrFail($id);

        $sketchbooks = $list->sketchbooks()
            ->with('user:id,username,display_name,avatar_url')
            ->withCount('pages')
            ->paginate(12);

        // Format similarly to SketchbookController
        $sketchbooks->getCollection()->transform(function ($s) use ($request) {
            return [
                'id' => $s->id,
                'title' => $s->title,
                'description' => $s->description,
                'category' => $s->category,
                'cover' => [
                    'image' => $s->cover_image_url,
                    'color' => $s->cover_color ?? '#3B82F6',
                ],
                'page_count' => $s->pages_count ?? 0,
                'visibility' => $s->visibility,
                'is_for_sale' => (bool) $s->is_for_sale,
                'price' => $s->price,
                'is_liked' => $s->likes()->where('user_id', $request->user()->id)->exists(),
                'updated_at' => $s->updated_at->diffForHumans(),
                'created_at' => $s->created_at->toDateString(),
                'artist' => $s->user
                    ? ($s->user->display_name ?: $s->user->username)
                    : 'Unknown',
                'artist_username' => $s->user?->username,
                'user' => $s->user ? [
                    'id' => $s->user_id,
                    'username' => $s->user->username ?? 'Unknown',
                    'display_name' => $s->user->display_name ?? null,
                    'avatar_url' => $s->user->avatar_url ?? null,
                ] : null,
            ];
        });

        return response()->json([
            'success' => true,
            'list' => [
                'id' => $list->id,
                'name' => $list->name,
                'is_private' => $list->is_private,
            ],
            'sketchbooks' => $sketchbooks
        ]);
    }

    /**
     * Add a sketchbook to a specific list.
     */
    public function addSketchbook(Request $request, int $id)
    {
        $request->validate([
            'sketchbook_id' => 'required|exists:sketchbooks,id'
        ]);

        $list = LibraryList::where('user_id', $request->user()->id)->findOrFail($id);

        // syncWithoutDetaching prevents duplicates
        $list->sketchbooks()->syncWithoutDetaching([$request->sketchbook_id]);

        return response()->json([
            'success' => true,
            'message' => 'Saved to list.'
        ]);
    }

    /**
     * Remove a sketchbook from a specific list.
     */
    public function removeSketchbook(Request $request, int $id, int $sketchbookId)
    {
        $list = LibraryList::where('user_id', $request->user()->id)->findOrFail($id);
        
        $list->sketchbooks()->detach($sketchbookId);

        return response()->json([
            'success' => true,
            'message' => 'Removed from list.'
        ]);
    }

    /**
     * Delete a list.
     */
    public function destroy(Request $request, int $id)
    {
        $deleted = LibraryList::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->delete();

        if (!$deleted) {
            abort(404);
        }

        return response()->json([
            'success' => true,
            'message' => 'List deleted successfully.',
        ]);
    }
}
