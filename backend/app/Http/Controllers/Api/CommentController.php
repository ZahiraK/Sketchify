<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Comment;
use App\Models\CommentReport;
use App\Models\Notification;
use App\Models\Sketchbook;
use App\Models\User;
use App\Support\PlatformSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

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

        $authUserId = auth('sanctum')->id();

        $comments = Comment::where('sketchbook_id', $sketchbook->id)
            ->with('user:id,username,display_name,avatar_url')
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        $likedSet = collect();
        if ($authUserId && $comments->isNotEmpty()) {
            $likedSet = DB::table('comment_likes')
                ->where('user_id', $authUserId)
                ->whereIn('comment_id', $comments->pluck('id'))
                ->pluck('comment_id')
                ->flip();
        }

        $comments->getCollection()->transform(function ($c) use ($authUserId, $likedSet) {
            $likedByMe = $authUserId ? $likedSet->has($c->id) : false;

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
        $artist = User::where('username', $username)->firstOrFail();
        Sketchbook::where('user_id', $artist->id)->findOrFail($id);

        $comment = Comment::where('sketchbook_id', $id)->findOrFail($commentId);
        $user    = $request->user();

        $alreadyLiked = $comment->likedBy()->where('user_id', $user->id)->exists();

        if ($alreadyLiked) {
            $comment->likedBy()->detach($user->id);
        } else {
            $comment->likedBy()->attach($user->id, ['created_at' => now()]);
        }

        $likes = $comment->likedBy()->count();
        $comment->update(['likes' => $likes]);

        return response()->json([
            'likes'       => $likes,
            'liked_by_me' => !$alreadyLiked,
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

    /**
     * POST /api/profile/:username/sketchbooks/:id/comments/:commentId/report
     */
    public function report(Request $request, string $username, int $id, int $commentId)
    {
        $request->validate(['reason' => 'nullable|string|max:500']);

        $artist = User::where('username', $username)->firstOrFail();
        Sketchbook::where('user_id', $artist->id)->findOrFail($id);

        $comment  = Comment::where('sketchbook_id', $id)->findOrFail($commentId);
        $reporter = $request->user();

        if ($comment->user_id === $reporter->id) {
            return response()->json(['message' => 'You cannot report your own comment.'], 422);
        }

        $existing = CommentReport::where('comment_id', $comment->id)
            ->where('reporter_id', $reporter->id)
            ->first();

        if ($existing) {
            return response()->json(['message' => 'You already reported this comment.'], 422);
        }

        $report = CommentReport::create([
            'comment_id'  => $comment->id,
            'reporter_id' => $reporter->id,
            'reason'      => $request->input('reason'),
            'status'      => 'pending',
        ]);

        if (PlatformSettings::isOn('report_alert')) {
            $admins = User::where('is_admin', true)->get();
            foreach ($admins as $admin) {
                Notification::create([
                    'user_id' => $admin->id,
                    'type'    => 'comment_report',
                    'data'    => [
                        'report_id'  => $report->id,
                        'comment_id' => $comment->id,
                        'message'    => 'Comment reported for review',
                        'sub'        => '@' . ($reporter->username ?? 'user'),
                        'link_id'    => $comment->sketchbook_id,
                    ],
                ]);
            }
        }

        \Illuminate\Support\Facades\Cache::forget('admin:dashboard:stats');

        return response()->json(['message' => 'Comment reported. Our team will review it.']);
    }
}
