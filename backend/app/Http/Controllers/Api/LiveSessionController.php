<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\LiveSession;
use Illuminate\Http\JsonResponse;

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
            // ignoring 'tag' for now as live sessions don't have tags in db

            $query = LiveSession::with(['user']);

            if ($status !== 'all') {
                if ($status === 'live') {
                    $query->where('status', 'live');
                } elseif ($status === 'scheduled') {
                    // Assuming 'scheduled' conceptually means 'live' but started in future, 
                    // or 'ended' depending on schema. We only have 'live' and 'ended' statuses.
                    // So we can filter out 'ended' if someone wants live/scheduled.
                    $query->where('status', 'live');
                }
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

            $paginator = $query->orderByRaw("FIELD(status, 'live', 'ended')")
                ->orderBy('started_at', 'desc')
                ->paginate(12);

            $data = collect($paginator->items())->map(function ($session) {
                $artist = $session->user;
                return [
                    'id' => $session->id,
                    'title' => $session->title,
                    'artist' => current(array_filter([$artist->display_name, $artist->username, 'Artist'])),
                    'image' => $session->stream_url ?? null, // Fallbacks handled by frontend getImageUrl
                    'status' => $session->status,
                    'scheduled_at' => $session->started_at ? $session->started_at->toIso8601String() : null,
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
}
