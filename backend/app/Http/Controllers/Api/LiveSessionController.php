<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\LiveSession;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\PersonalAccessToken;

class LiveSessionController extends Controller
{
    /**
     * Get paginated live sessions.
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $search = $request->query('search');
            $status = strtolower($request->query('status', 'all'));
            $tag = $request->query('tag', 'All');

            $query = LiveSession::with(['user']);

            // Never include 'ended' sessions
            $query->whereIn('status', ['live', 'scheduled']);

            if ($status !== 'all') {
                if ($status === 'live') {
                    $query->where('status', 'live');
                } elseif ($status === 'scheduled') {
                    $query->where('status', 'scheduled');
                }
            }

            if ($tag !== 'All') {
                $query->whereHas('user', function($q) use ($tag) {
                    $q->where('mediums', 'LIKE', '%' . $tag . '%');
                });
            }

            if ($search) {
                $query->where(function($q) use ($search) {
                    $q->where('title', 'LIKE', '%' . $search . '%')
                      ->orWhereHas('user', function($u) use ($search) {
                          $u->where('display_name', 'LIKE', '%' . $search . '%')
                            ->orWhere('username', 'LIKE', '%' . $search . '%');
                      });
                });
            }

            $paginator = $query->orderByRaw("FIELD(status, 'live', 'scheduled')")
                ->orderBy('started_at', 'asc') // Sooner scheduled lives show first
                ->paginate(12);

            $user = $request->user();
            $userReminders = [];
            if ($user) {
                $userReminders = DB::table('live_session_reminders')
                    ->where('user_id', $user->id)
                    ->pluck('live_session_id')
                    ->toArray();
            }

            $data = collect($paginator->items())->map(function ($session) use ($userReminders) {
                $artist = $session->user;
                return [
                    'id' => $session->id,
                    'title' => $session->title,
                    'message' => $session->message,
                    'artist' => current(array_filter([$artist->display_name, $artist->username, 'Artist'])),
                    'artist_username' => $artist->username,
                    'artist_avatar' => $artist->avatar ?? null,
                    'image' => $this->resolveSessionImage($session),
                    'status' => $session->status,
                    'scheduled_at' => $session->started_at ? $session->started_at->toIso8601String() : null,
                    'is_reminded' => in_array($session->id, $userReminders),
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
            \Log::error('Error in LiveSessionController@index: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to load live sessions',
                'data' => []
            ], 500);
        }
    }

    /**
     * Get a single live session by ID.
     */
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
            $isReminded = false;
            if ($user) {
                $isReminded = DB::table('live_session_reminders')
                    ->where('user_id', $user->id)
                    ->where('live_session_id', $session->id)
                    ->exists();
            }

            $artist = $session->user;

            return response()->json([
                'success' => true,
                'data' => [
                    'id' => $session->id,
                    'title' => $session->title,
                    'message' => $session->message,
                    'artist' => current(array_filter([$artist->display_name, $artist->username, 'Artist'])),
                    'artist_username' => $artist->username,
                    'artist_avatar' => $artist->avatar ?? null,
                    'image' => $this->resolveSessionImage($session),
                    'status' => $session->status,
                    'scheduled_at' => $session->started_at ? $session->started_at->toIso8601String() : null,
                    'is_reminded' => $isReminded,
                ],
            ]);
        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Session not found.',
            ], 404);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load session.',
            ], 500);
        }
    }

    /**
     * Subscribe user to get notified when session starts.
     */
    public function notify(Request $request, $id): JsonResponse
    {
        try {
            $session = LiveSession::findOrFail($id);
            $user = $request->user();

            $existing = DB::table('live_session_reminders')
                ->where('user_id', $user->id)
                ->where('live_session_id', $session->id)
                ->first();

            if ($existing) {
                // Toggle off
                DB::table('live_session_reminders')->where('id', $existing->id)->delete();
                return response()->json([
                    'success' => true,
                    'action'  => 'removed',
                    'message' => 'Reminder removed.'
                ]);
            } else {
                DB::table('live_session_reminders')->insert([
                    'user_id' => $user->id,
                    'live_session_id' => $session->id,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
                return response()->json([
                    'success' => true,
                    'action'  => 'added',
                    'message' => 'Reminder set successfully.'
                ]);
            }

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to set notification'
            ], 500);
        }
    }

    /**
     * Mock endpoint to forcibly start a live session and send notifications.
     */
    public function mockStart($id): JsonResponse
    {
        try {
            $session = LiveSession::with('user')->findOrFail($id);

            // Update session status
            $session->update([
                'status' => 'live'
            ]);

            // Find all users who subscribed to a reminder
            $reminders = DB::table('live_session_reminders')
                ->where('live_session_id', $session->id)
                ->get();

            foreach ($reminders as $reminder) {
                Notification::create([
                    'user_id' => $reminder->user_id,
                    'type' => 'live_start',
                    'data' => [
                        'live_session_id' => $session->id,
                        'message' => "The session '{$session->title}' has just started LIVE!",
                        'artist_name' => $session->user->display_name ?? $session->user->username ?? 'Artist',
                        'link' => "/live/{$session->id}",
                        'icon' => 'bell',
                    ],
                ]);
            }

            // Cleanup
            DB::table('live_session_reminders')->where('live_session_id', $session->id)->delete();

            return response()->json([
                'success' => true,
                'message' => 'Session Started and Notifications dispatched!'
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to start session: ' . $e->getMessage()
            ], 500);
        }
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
