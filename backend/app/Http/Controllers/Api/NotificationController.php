<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\Currency;
use App\Models\Notification;
use App\Models\User;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $notifications = Notification::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->paginate(20);

        $unreadCount = Notification::where('user_id', $user->id)
            ->whereNull('read_at')
            ->count();

        $notifications->getCollection()->transform(
            fn ($n) => $this->formatNotification($n)
        );

        return response()->json([
            'success'      => true,
            'data'         => $notifications->items(),
            'unread_count' => $unreadCount,
        ]);
    }

    public function markAsRead(Request $request, int $id)
    {
        $userId = $request->user()->id;

        $notification = Notification::where('user_id', $userId)
            ->findOrFail($id);

        if (!$notification->read_at) {
            $notification->update(['read_at' => now()]);
        }

        return response()->json([
            'success' => true,
            'message' => 'Marked as read.',
            'unread_count' => $this->unreadCountForUser($userId),
        ]);
    }

    public function markAllAsRead(Request $request)
    {
        $userId = $request->user()->id;

        Notification::where('user_id', $userId)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json([
            'success' => true,
            'message' => 'All marked as read.',
            'unread_count' => 0,
        ]);
    }

    public function unreadCount(Request $request)
    {
        $count = Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->count();

        return response()->json([
            'success' => true,
            'count'   => $count,
        ]);
    }

    public function destroy(Request $request, int $id)
    {
        $userId = $request->user()->id;

        Notification::where('user_id', $userId)
            ->findOrFail($id)
            ->delete();

        return response()->json([
            'success' => true,
            'message' => 'Notification deleted.',
            'unread_count' => $this->unreadCountForUser($userId),
        ]);
    }

    private function unreadCountForUser(int $userId): int
    {
        return Notification::where('user_id', $userId)
            ->whereNull('read_at')
            ->count();
    }

    private function formatNotification(Notification $n): array
    {
        $data = $this->normalizeData($n->type, $n->data ?? []);
        [$title, $subtitle, $url] = $this->resolvePresentation($n->type, $data);

        return [
            'id'               => $n->id,
            'type'             => $n->type,
            'title'            => $title,
            'subtitle'         => $subtitle,
            'message'          => $subtitle,
            'url'              => $url,
            'is_read'          => !is_null($n->read_at),
            'read_at'          => $n->read_at?->toISOString(),
            'created_at'       => $n->created_at?->toISOString(),
            'created_at_human' => $n->created_at?->diffForHumans() ?? '',
            'data'             => $data,
        ];
    }

    private function normalizeData(string $type, array $data): array
    {
        if ($type === 'new_follower') {
            $data['from_user'] = $data['follower_name'] ?? $data['from_user'] ?? 'Someone';
            $data['from_user_id'] = $data['follower_id'] ?? $data['from_user_id'] ?? null;

            if (empty($data['follower_username']) && !empty($data['from_user_id'])) {
                $data['follower_username'] = User::where('id', $data['from_user_id'])->value('username');
            }
        }

        if ($type === 'sketchbook_like') {
            $data['from_user'] = $data['liker_name'] ?? $data['from_user'] ?? 'Someone';
            $data['from_user_id'] = $data['liker_id'] ?? $data['from_user_id'] ?? null;

            if (empty($data['liker_username']) && !empty($data['from_user_id'])) {
                $data['liker_username'] = User::where('id', $data['from_user_id'])->value('username');
            }
        }

        if (in_array($type, ['new_message', 'comment', 'reply'], true)) {
            $data['from_user'] = $data['sender_name'] ?? $data['from_user'] ?? 'Someone';
            $data['from_user_id'] = $data['sender_id'] ?? $data['from_user_id'] ?? null;
        }

        if (in_array($type, ['live_start', 'live'], true)) {
            $data['from_user'] = $data['artist_name'] ?? $data['from_user'] ?? 'Someone';
            $data['live_session_id'] = $data['live_session_id']
                ?? $this->liveSessionIdFromLink($data['link'] ?? null);
        }

        if ($type === 'system_alert' && empty($data['live_session_id'])) {
            $data['live_session_id'] = $this->liveSessionIdFromLink($data['link'] ?? null);
        }

        return $data;
    }

    private function resolvePresentation(string $type, array $data): array
    {
        return match ($type) {
            'sale_success' => [
                'New Sale',
                isset($data['sketchbook_title'])
                    ? ($data['buyer_name'] ?? 'Someone') . ' bought "' . $data['sketchbook_title'] . '"'
                      . (isset($data['license_type']) ? ' · ' . ucfirst($data['license_type']) : '')
                      . (isset($data['amount']) ? ' · ' . Currency::format((float) $data['amount']) : '')
                    : 'You made a sale',
                '/artist/sales',
            ],
            'new_follower' => [
                'New Follower',
                ($data['from_user'] ?? 'Someone') . ' started following you',
                !empty($data['follower_username'])
                    ? '/profile/' . $data['follower_username']
                    : (!empty($data['from_user_id']) ? '/profile/' . $data['from_user_id'] : '/user'),
            ],
            'new_message', 'comment', 'reply' => [
                $type === 'reply' ? 'New Reply' : ($type === 'comment' ? 'New Comment' : 'New Message'),
                $type === 'reply'
                    ? ($data['from_user'] ?? 'Someone') . ' replied to your comment'
                    : ($data['from_user'] ?? 'Someone') . ' commented'
                      . (!empty($data['message']) ? ': "' . $data['message'] . '"' : ''),
                $this->sketchbookUrl($data) ?? '/chat',
            ],
            'sketchbook_like' => [
                'New Like',
                isset($data['sketchbook_title'])
                    ? ($data['from_user'] ?? 'Someone') . ' liked "' . $data['sketchbook_title'] . '"'
                    : ($data['from_user'] ?? 'Someone') . ' liked your sketchbook',
                $this->sketchbookUrl($data) ?? '/library',
            ],
            'live_start', 'live' => [
                'Live Session',
                ($data['from_user'] ?? 'Someone') . ' is live now',
                !empty($data['live_session_id']) ? '/live/' . $data['live_session_id'] : '/live-sessions',
            ],
            'system_alert' => [
                'Notification',
                $data['message'] ?? 'You have a new notification',
                !empty($data['live_session_id'])
                    ? '/live/' . $data['live_session_id']
                    : ($this->sketchbookUrl($data) ?? ($data['link'] ?? '/user')),
            ],
            default => [
                'Notification',
                $data['message'] ?? 'You have a new notification',
                $data['link'] ?? '/user',
            ],
        };
    }

    private function sketchbookUrl(array $data): ?string
    {
        $sketchbookId = $data['sketchbook_id'] ?? null;
        if (!$sketchbookId) {
            return null;
        }

        $username = $data['artist_username'] ?? $data['username'] ?? null;
        if ($username) {
            return '/profile/' . $username . '/sketchbook/' . $sketchbookId . '/read';
        }

        return '/sketchbook/' . $sketchbookId;
    }

    private function liveSessionIdFromLink(?string $link): ?int
    {
        if (!$link || !preg_match('#/live/(\d+)#', $link, $matches)) {
            return null;
        }

        return (int) $matches[1];
    }
}
