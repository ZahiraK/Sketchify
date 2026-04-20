<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\Sketchbook;
use App\Models\User;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    /**
     * GET /api/profile/:username/sketchbooks/:id/comments
     * Public — fetch paginated comments for a public sketchbook.
     */
    public function index(Request $request, string $username, int $id)
    {
        $artist = User::where('username', $username)->firstOrFail();
        $viewer = $request->user('sanctum');
        $query  = Sketchbook::where('user_id', $artist->id);

        if (!$viewer || $viewer->id !== $artist->id) {
            $query->where('visibility', 'public')->where('is_archived', false);
        }
        $sketchbook = $query->findOrFail($id);

        if (!($sketchbook->allow_comments ?? true)) {
            return response()->json(['data' => [], 'allow_comments' => false]);
        }

        $authUserId = $request->user()?->id;

        $comments = Comment::where('sketchbook_id', $sketchbook->id)
            ->with('user:id,username,display_name,avatar_url')
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        $comments->getCollection()->transform(function ($c) use ($authUserId) {
            $likedByMe = $authUserId
                ? $c->likedBy()->where('user_id', $authUserId)->exists()
                : false;

            return [
                'id'           => $c->id,
                'body'         => $c->body,
                'likes'        => $c->likes ?? 0,
                'liked_by_me'  => $likedByMe,
                'created_at'   => $c->created_at->diffForHumans(),
                'user'         => [
                    'username'     => $c->user->username,
                    'display_name' => $c->user->display_name,
                    'avatar_url'   => $c->user->avatar_url,
                ],
            ];
        });

        return response()->json(array_merge(
            $comments->toArray(),
            ['allow_comments' => true]
        ));
    }

    /**
     * POST /api/profile/:username/sketchbooks/:id/comments
     * Auth required. Posts a comment.
     */
    public function store(Request $request, string $username, int $id)
    {
        $request->validate(['body' => 'required|string|max:500|min:2']);

        $artist = User::where('username', $username)->firstOrFail();
        $viewer = $request->user();
        $query  = Sketchbook::where('user_id', $artist->id);

        if (!$viewer || $viewer->id !== $artist->id) {
            $query->where('visibility', 'public')->where('is_archived', false);
        }
        $sketchbook = $query->findOrFail($id);

        if (!($sketchbook->allow_comments ?? true)) {
            return response()->json(['message' => 'Comments are disabled.'], 403);
        }

        $comment = Comment::create([
            'user_id'       => $request->user()->id,
            'sketchbook_id' => $sketchbook->id,
            'body'          => $request->body,
        ]);

        $comment = $comment->fresh();
        $comment->load('user');

        return response()->json([
            'id'          => $comment->id,
            'body'        => $comment->body,
            'likes'       => 0,
            'liked_by_me' => false,
            'created_at'  => $comment->created_at->diffForHumans(),
            'user'        => [
                'username'     => $comment->user->username,
                'display_name' => $comment->user->display_name,
                'avatar_url'   => $comment->user->avatar_url,
            ],
        ], 201);
    }

    /**
     * POST /api/profile/:username/sketchbooks/:id/comments/:commentId/like
     * Auth required. Toggles a like on a comment. Returns new like count + liked state.
     */
    public function toggleLike(Request $request, string $username, int $id, int $commentId)
    {
        $comment = Comment::where('sketchbook_id', $id)->findOrFail($commentId);
        $user    = $request->user();

        $alreadyLiked = $comment->likedBy()->where('user_id', $user->id)->exists();

        if ($alreadyLiked) {
            $comment->likedBy()->detach($user->id);
            $comment->decrement('likes');
            $liked = false;
        } else {
            $comment->likedBy()->attach($user->id);
            $comment->increment('likes');
            $liked = true;
        }

        return response()->json([
            'likes'       => $comment->fresh()->likes,
            'liked_by_me' => $liked,
        ]);
    }

    /**
     * DELETE /api/profile/:username/sketchbooks/:id/comments/:commentId
     * Auth required. Can delete own comment or artist can delete any.
     */
    public function destroy(Request $request, string $username, int $id, int $commentId)
    {
        $artist  = User::where('username', $username)->firstOrFail();
        $viewer  = $request->user();
        $comment = Comment::where('sketchbook_id', $id)->findOrFail($commentId);

        // Must be own comment or the artist themselves
        if ($comment->user_id !== $viewer->id && $viewer->id !== $artist->id) {
            return response()->json(['message' => 'Unauthorized.'], 403);
        }

        $comment->delete();

        return response()->json(['message' => 'Comment deleted.']);
    }
}
