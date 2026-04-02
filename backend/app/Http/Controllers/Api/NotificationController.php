<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/artist/notifications
     * Returns paginated notifications + unread count for bell badge.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        $unreadCount = Notification::where('user_id', $user->id)
            ->whereNull('read_at')
            ->count();

        $notifications->getCollection()->transform(
            fn($n) => $this->formatNotification($n)
        );

        return response()->json([
            'success'      => true,
            'data'         => $notifications->items(),
            'unread_count' => $unreadCount,
        ]);
    }

    /**
     * PATCH /api/artist/notifications/{id}/read
     * Marks a single notification as read.
     */
    public function markAsRead(Request $request, int $id)
    {
        $notification = Notification::where('user_id', $request->user()->id)
            ->findOrFail($id);

        if (!$notification->read_at) {
            $notification->update(['read_at' => now()]);
        }

        return response()->json(['message' => 'Marked as read.']);
    }

    /**
     * PATCH /api/artist/notifications/read-all
     * Marks ALL unread notifications as read.
     */
    public function markAllAsRead(Request $request)
    {
        Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['message' => 'All marked as read.']);
    }

    /**
     * GET /api/artist/notifications/unread-count
     * Lightweight — just the count. Poll every 30s for badge updates.
     */
    public function unreadCount(Request $request)
    {
        $count = Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'success' => true,
            'count'   => $count
        ]);
    }

    /**
     * DELETE /api/artist/notifications/{id}
     */
    public function destroy(Request $request, int $id)
    {
        Notification::where('user_id', $request->user()->id)
            ->findOrFail($id)
            ->delete();

        return response()->json(['message' => 'Notification deleted.']);
    }

    // ── Format ────────────────────────────────────────────────────────────────
    private function formatNotification(Notification $n): array
    {
        $data = $n->data;

        [$title, $subtitle, $url] = match ($n->type) {
            'sale_success' => [
                'New Sale',
                isset($data['sketchbook_title'])
                    ? "You sold \"{$data['sketchbook_title']}\""
                      . (isset($data['amount']) ? " · {$data['amount']} MAD" : "")
                    : "You made a sale",
                isset($data['sketchbook_id'])
                    ? "/artist/sketchbooks/{$data['sketchbook_id']}"
                    : "/artist/dashboard",
            ],
            'new_follower' => [
                'New Follower',
                ($data['follower_name'] ?? 'Someone') . " started following you",
                "/artist/dashboard",
            ],
            'new_message' => [
                'New Message',
                ($data['sender_name'] ?? 'Someone') . " sent you a message",
                "/artist/messages",
            ],
            'sketchbook_like' => [
                'New Like',
                isset($data['liker_name'], $data['sketchbook_title'])
                    ? "{$data['liker_name']} liked \"{$data['sketchbook_title']}\""
                    : "Someone liked your sketchbook",
                isset($data['sketchbook_id'])
                    ? "/artist/sketchbooks/{$data['sketchbook_id']}"
                    : "/artist/sketchbooks",
            ],
            'live_start' => [
                'Live Session',
                ($data['artist_name'] ?? 'Someone') . " is now live",
                "/live",
            ],
            'system_alert' => [
                'System Alert',
                $data['message'] ?? "Platform notification",
                null,
            ],
            default => [
                'Notification',
                $data['message'] ?? '',
                null,
            ],
        };

        return [
            'id'         => $n->id,
            'type'       => $n->type,
            'title'      => $title,
            'subtitle'   => $subtitle,
            'url'        => $url,
            'is_read'    => !is_null($n->read_at),
            'read_at'    => $n->read_at?->toISOString(),
            'created_at_human' => $n->created_at->diffForHumans(),
            'data'       => $data,
        ];
    }
}
