<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\LiveSession;
use App\Models\Notification;
use App\Support\YoutubeUrl;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\PersonalAccessToken;

class LiveSessionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        try {
            $search = $request->query('search');
            $status = strtolower($request->query('status', 'all'));
            $tag = $request->query('tag', 'All');

            $query = LiveSession::with(['user']);
            $query->whereIn('status', ['live', 'scheduled']);

            if ($status !== 'all') {
                $query->where('status', $status);
            }

            if ($tag !== 'All') {
                $query->whereHas('user', fn ($q) => $q->where('mediums', 'LIKE', '%' . $tag . '%'));
            }

            if ($search) {
                $query->where(function ($q) use ($search) {
                    $q->where('title', 'LIKE', "%{$search}%")
                        ->orWhereHas('user', function ($u) use ($search) {
                            $u->where('display_name', 'LIKE', "%{$search}%")
                                ->orWhere('username', 'LIKE', "%{$search}%");
                        });
                });
            }

            $paginator = $query->orderByRaw("FIELD(status, 'live', 'scheduled')")
                ->orderBy('started_at', 'asc')
                ->paginate(12);

            $user = $request->user();
            $userReminders = $user
                ? DB::table('live_session_reminders')->where('user_id', $user->id)->pluck('live_session_id')->all()
                : [];

            $data = collect($paginator->items())->map(
                fn ($session) => $this->formatSession($session, $userReminders, $user?->id)
            );

            return response()->json([
                'success' => true,
                'data' => $data,
                'meta' => [
                    'current_page' => $paginator->currentPage(),
                    'last_page'    => $paginator->lastPage(),
                    'total'        => $paginator->total(),
                ],
            ]);
        } catch (\Exception $e) {
            \Log::error('LiveSessionController@index: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to load live sessions',
                'data'    => [],
            ], 500);
        }
    }

    public function show(Request $request, $id): JsonResponse
    {
        try {
            $session = LiveSession::with(['user'])->findOrFail($id);

            if ($session->status === 'ended') {
                return response()->json([
                    'success' => false,
                    'message' => 'This session has ended.',
                ], 404);
            }

            $user = $this->optionalUser($request);
            $userReminders = $user
                ? DB::table('live_session_reminders')->where('user_id', $user->id)->pluck('live_session_id')->all()
                : [];

            return response()->json([
                'success' => true,
                'data'    => $this->formatSession($session, $userReminders, $user?->id),
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Session not found.'], 404);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to load session.'], 500);
        }
    }

    public function notify(Request $request, $id): JsonResponse
    {
        try {
            $session = LiveSession::findOrFail($id);
            $user = $request->user();

            if ($session->status !== 'scheduled') {
                return response()->json(['success' => false, 'message' => 'Reminders are only for scheduled sessions.'], 422);
            }

            $existing = DB::table('live_session_reminders')
                ->where('user_id', $user->id)
                ->where('live_session_id', $session->id)
                ->first();

            if ($existing) {
                DB::table('live_session_reminders')->where('id', $existing->id)->delete();

                return response()->json(['success' => true, 'action' => 'removed', 'message' => 'Reminder removed.']);
            }

            DB::table('live_session_reminders')->insert([
                'user_id'         => $user->id,
                'live_session_id' => $session->id,
                'created_at'      => now(),
                'updated_at'      => now(),
            ]);

            return response()->json(['success' => true, 'action' => 'added', 'message' => 'Reminder set successfully.']);
        } catch (\Exception $e) {
            return response()->json(['success' => false, 'message' => 'Failed to set notification'], 500);
        }
    }

    /** Artist: list own sessions (all statuses). */
    public function artistIndex(Request $request): JsonResponse
    {
        $sessions = LiveSession::where('user_id', $request->user()->id)
            ->orderByRaw("FIELD(status, 'live', 'scheduled', 'ended')")
            ->orderByDesc('started_at')
            ->get()
            ->map(fn ($s) => $this->formatSession($s, [], $request->user()->id));

        return response()->json(['success' => true, 'data' => $sessions]);
    }

    /** Artist: schedule a new session. */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'        => 'required|string|max:255',
            'message'      => 'nullable|string|max:2000',
            'stream_url'   => 'nullable|string|max:500',
            'scheduled_at' => 'required|date|after:now',
        ]);

        if (!empty($data['stream_url']) && !YoutubeUrl::isValid($data['stream_url'])) {
            return response()->json(['message' => 'Please provide a valid YouTube URL.'], 422);
        }

        $session = LiveSession::create([
            'user_id'    => $request->user()->id,
            'title'      => $data['title'],
            'message'    => $data['message'] ?? null,
            'stream_url' => $data['stream_url'] ?? null,
            'status'     => 'scheduled',
            'started_at' => $data['scheduled_at'],
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Live session scheduled.',
            'data'    => $this->formatSession($session->load('user'), [], $request->user()->id),
        ], 201);
    }

    /** Artist: update a scheduled session. */
    public function update(Request $request, int $id): JsonResponse
    {
        $session = $this->ownedSession($request, $id);

        if ($session->status !== 'scheduled') {
            return response()->json(['message' => 'Only scheduled sessions can be edited.'], 422);
        }

        $data = $request->validate([
            'title'        => 'sometimes|required|string|max:255',
            'message'      => 'nullable|string|max:2000',
            'stream_url'   => 'nullable|string|max:500',
            'scheduled_at' => 'sometimes|required|date|after:now',
        ]);

        if (array_key_exists('stream_url', $data) && $data['stream_url'] && !YoutubeUrl::isValid($data['stream_url'])) {
            return response()->json(['message' => 'Please provide a valid YouTube URL.'], 422);
        }

        $session->update([
            'title'      => $data['title'] ?? $session->title,
            'message'    => array_key_exists('message', $data) ? $data['message'] : $session->message,
            'stream_url' => array_key_exists('stream_url', $data) ? $data['stream_url'] : $session->stream_url,
            'started_at' => $data['scheduled_at'] ?? $session->started_at,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Session updated.',
            'data'    => $this->formatSession($session->fresh('user'), [], $request->user()->id),
        ]);
    }

    /** Artist: cancel a scheduled session. */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $session = $this->ownedSession($request, $id);

        if ($session->status !== 'scheduled') {
            return response()->json(['message' => 'Only scheduled sessions can be cancelled.'], 422);
        }

        DB::table('live_session_reminders')->where('live_session_id', $session->id)->delete();
        $session->delete();

        return response()->json(['success' => true, 'message' => 'Session cancelled.']);
    }

    /** Artist: go live (requires YouTube stream URL). */
    public function start(Request $request, int $id): JsonResponse
    {
        $session = $this->ownedSession($request, $id);

        if ($session->status === 'live') {
            return response()->json(['message' => 'Session is already live.'], 422);
        }

        if ($session->status === 'ended') {
            return response()->json(['message' => 'This session has ended.'], 422);
        }

        $data = $request->validate([
            'stream_url' => 'nullable|string|max:500',
        ]);

        $streamUrl = $data['stream_url'] ?? $session->stream_url;
        if (!$streamUrl || !YoutubeUrl::isValid($streamUrl)) {
            return response()->json([
                'message' => 'A valid YouTube live URL is required to go live.',
            ], 422);
        }

        $session->update([
            'status'     => 'live',
            'stream_url' => $streamUrl,
            'started_at' => now(),
            'ended_at'   => null,
        ]);

        $this->dispatchLiveStartNotifications($session->fresh('user'));

        return response()->json([
            'success' => true,
            'message' => 'You are live! Share the session link with your audience.',
            'data'    => $this->formatSession($session->fresh('user'), [], $request->user()->id),
        ]);
    }

    /** Artist: end a live session. */
    public function end(Request $request, int $id): JsonResponse
    {
        $session = $this->ownedSession($request, $id);

        if ($session->status !== 'live') {
            return response()->json(['message' => 'Only live sessions can be ended.'], 422);
        }

        $session->update([
            'status'   => 'ended',
            'ended_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Live session ended.',
            'data'    => $this->formatSession($session->fresh('user'), [], $request->user()->id),
        ]);
    }

    private function ownedSession(Request $request, int $id): LiveSession
    {
        $session = LiveSession::where('user_id', $request->user()->id)->findOrFail($id);

        return $session;
    }

    public static function dispatchLiveStartNotifications(LiveSession $session): void
    {
        $session->loadMissing('user');

        $reminders = DB::table('live_session_reminders')
            ->where('live_session_id', $session->id)
            ->get();

        foreach ($reminders as $reminder) {
            Notification::create([
                'user_id' => $reminder->user_id,
                'type'    => 'live_start',
                'data'    => [
                    'live_session_id' => $session->id,
                    'message'         => "The session '{$session->title}' has just started LIVE!",
                    'artist_name'     => $session->user->display_name ?? $session->user->username ?? 'Artist',
                    'link'            => "/live/{$session->id}",
                    'icon'            => 'bell',
                ],
            ]);
        }

        DB::table('live_session_reminders')->where('live_session_id', $session->id)->delete();
    }

    private function formatSession(LiveSession $session, array $userReminders = [], ?int $viewerId = null): array
    {
        $artist = $session->user;
        $videoId = YoutubeUrl::extractVideoId($session->stream_url);
        $image = YoutubeUrl::thumbnailUrl($session->stream_url)
            ?? $this->resolveSessionImage($session);

        return [
            'id'               => $session->id,
            'title'            => $session->title,
            'message'          => $session->message,
            'artist'           => current(array_filter([$artist?->display_name, $artist?->username, 'Artist'])),
            'artist_username'  => $artist?->username,
            'artist_avatar'    => $artist?->avatar ?? null,
            'image'            => $image,
            'status'           => $session->status,
            'stream_url'       => $session->stream_url,
            'youtube_video_id' => $videoId,
            'youtube_embed_url'=> $videoId && $session->status === 'live'
                ? YoutubeUrl::embedUrl($session->stream_url, true)
                : null,
            'scheduled_at'     => $session->started_at?->toIso8601String(),
            'ended_at'         => $session->ended_at?->toIso8601String(),
            'is_reminded'      => in_array($session->id, $userReminders, true),
            'is_owner'         => $viewerId && $artist && (int) $artist->id === (int) $viewerId,
            'share_url'        => rtrim(config('app.frontend_url', 'http://localhost:5173'), '/') . "/live/{$session->id}",
        ];
    }

    private function resolveSessionImage(LiveSession $session): ?string
    {
        $streamUrl = $session->stream_url;
        if ($streamUrl && $this->looksLikeImageUrl($streamUrl)) {
            return $streamUrl;
        }

        return $session->user->avatar_url ?? null;
    }

    private function looksLikeImageUrl(?string $url): bool
    {
        if (!$url) {
            return false;
        }

        if (preg_match('/\.(jpe?g|png|webp|gif|avif)(\?|$)/i', $url)) {
            return true;
        }

        return (bool) preg_match('/(unsplash|bing\.net|cloudinary|images\.|imgur|picsum)/i', $url);
    }

    private function optionalUser(Request $request): ?\App\Models\User
    {
        if ($request->user()) {
            return $request->user();
        }

        $token = $request->bearerToken();
        if (!$token) {
            return null;
        }

        return PersonalAccessToken::findToken($token)?->tokenable;
    }
}
