<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Sketchbook;
use App\Models\User;
use App\Models\Follow;
use App\Models\Livesession;
use App\Models\SketchbookView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class LandingController extends Controller
{
    /**
     * Get data for the user landing page.
     */
    public function index(Request $request)
    {
        try {
            $user = Auth::user();
            $userId = $user->id;

            // 1. Continue Where You Left Off 
            // Now using SketchbookView instead of Likes to track history
            $continueData = SketchbookView::with(['sketchbook.user'])
                ->where('user_id', $userId)
                ->orderBy('updated_at', 'desc')
                ->limit(4)
                ->get()
                ->filter(function ($view) {
                    return $view->sketchbook !== null;
                })
                ->map(function ($view) use ($userId) {
                    $fallbacks = [
                        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800',
                        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
                    ];
                    $randomFallback = $fallbacks[$view->sketchbook_id % count($fallbacks)];
                    
                    // Check if user has also liked this sketchbook
                    $isLiked = \App\Models\Like::where('user_id', $userId)
                        ->where('sketchbook_id', $view->sketchbook_id)
                        ->exists();

                    return [
                        'sketchbook_id' => $view->sketchbook_id,
                        'title' => $view->sketchbook->title,
                        'image' => $view->sketchbook->cover_image_url ?? $randomFallback,
                        'last_viewed_at' => $view->updated_at?->toIso8601String() ?? null,
                        'artist' => $view->sketchbook->user->display_name ?: $view->sketchbook->user->username,
                        'is_liked' => $isLiked,
                        'progress_percent' => rand(20, 80),
                        'last_page_id' => 1,
                    ];
                })->values();

            // 2. Recommended for You
            $recommendedData = $this->getRecommendations($user);

            // 3. Live Sessions
            $liveSessions = $this->getLiveSessions($user);

            return response()->json([
                'success' => true,
                'continueWhereYouLeftOff' => $continueData,
                'recommendedForUser' => $recommendedData,
                'liveSessions' => $liveSessions,
            ]);

        } catch (\Exception $e) {
            \Log::error('Error in LandingController@index: ' . $e->getMessage() . ' - Line: ' . $e->getLine());
            return response()->json([
                'success' => false,
                'message' => 'Failed to load landing data: ' . $e->getMessage(),
                'continueWhereYouLeftOff' => [],
                'recommendedForUser' => [],
                'liveSessions' => [],
            ], 500);
        }
    }

    private function getRecommendations($user)
    {
        $userId = $user->id;

        // 1. Get Interaction History
        $followedIds = Follow::where('follower_id', $userId)->pluck('followed_id')->toArray();
        $likedArtistIds = \App\Models\Like::where('user_id', $userId)
            ->with('sketchbook')
            ->get()
            ->pluck('sketchbook.user_id')
            ->filter()
            ->unique()
            ->toArray();

        $interactedIds = array_unique(array_merge($followedIds, $likedArtistIds));
        $excludedIds = array_unique(array_merge($interactedIds, [$userId]));

        // 2. New User Case (No Intercations) -> Random Artists
        if (empty($interactedIds)) {
            return User::where('is_artist', true)
                ->where('id', '!=', $userId)
                ->withCount('followers')
                ->inRandomOrder()
                ->limit(4)
                ->get()
                ->map(function($artist) use ($user, $userId) {
                    return [
                        'id' => $artist->id,
                        'username' => $artist->username,
                        'name' => $artist->display_name ?: $artist->username ?: 'Artist',
                        'image' => $artist->avatar_url,
                        'is_following' => $userId ? $user->isFollowing($artist->id) : false,
                        'followers_count' => $artist->followers_count,
                    ];
                });
        }

        // 3. Smart Recommendations based on Styles & Context
        // Get preferred styles from interacted artists
        $preferredStyles = User::whereIn('id', $interactedIds)
            ->whereNotNull('art_style')
            ->pluck('art_style')
            ->toArray();
        
        $styleCounts = array_count_values($preferredStyles);
        arsort($styleCounts);
        $topStyles = array_slice(array_keys($styleCounts), 0, 2);

        // a. Same style artists
        $styledArtists = User::where('is_artist', true)
            ->whereNotIn('id', $excludedIds)
            ->where(function($q) use ($topStyles) {
                foreach ($topStyles as $style) {
                    $q->orWhere('art_style', 'like', "%{$style}%");
                }
            })
            ->withCount('followers')
            ->inRandomOrder()
            ->limit(2)
            ->get();

        // b. Social discovery (followed by those you follow)
        $socialArtists = User::where('is_artist', true)
            ->whereNotIn('id', array_merge($excludedIds, $styledArtists->pluck('id')->toArray()))
            ->whereHas('followers', function($q) use ($followedIds) {
                $q->whereIn('follower_id', $followedIds);
            })
            ->withCount('followers')
            ->inRandomOrder()
            ->limit(2)
            ->get();

        $recommendations = $styledArtists->concat($socialArtists);

        // c. Fallback to fill 4 slots
        if ($recommendations->count() < 4) {
            $fill = User::where('is_artist', true)
                ->whereNotIn('id', array_merge($excludedIds, $recommendations->pluck('id')->toArray()))
                ->withCount('followers')
                ->inRandomOrder()
                ->limit(4 - $recommendations->count())
                ->get();
            $recommendations = $recommendations->concat($fill);
        }

        return $recommendations->map(function($artist) use ($user, $userId) {
            return [
                'id' => $artist->id,
                'username' => $artist->username,
                'name' => $artist->display_name ?: $artist->username ?: 'Artist',
                'image' => $artist->avatar_url,
                'is_following' => $userId ? $user->isFollowing($artist->id) : false,
                'followers_count' => $artist->followers_count,
            ];
        });
    }

    private function getLiveSessions($user)
    {
        $userId = $user->id;
        
        $followedIds = Follow::where('follower_id', $userId)->pluck('followed_id')->toArray();
        $likedArtistIds = \App\Models\Like::where('user_id', $userId)
            ->with('sketchbook')
            ->get()
            ->pluck('sketchbook.user_id')
            ->filter()
            ->unique()
            ->toArray();

        $interactedIds = array_unique(array_merge($followedIds, $likedArtistIds));
        
        $preferredStyles = User::whereIn('id', $interactedIds)
            ->whereNotNull('art_style')
            ->pluck('art_style')
            ->toArray();
            
        $styleCounts = array_count_values($preferredStyles);
        arsort($styleCounts);
        $topStyles = array_slice(array_keys($styleCounts), 0, 2);

        // 1. Sessions from interacted artists
        $interactedSessions = Livesession::with(['user'])
            ->whereIn('status', ['live', 'scheduled'])
            ->whereIn('user_id', $interactedIds)
            ->orderBy('started_at', 'desc')
            ->limit(4)
            ->get();

        $sessions = $interactedSessions;

        // 2. Sessions based on styles
        if ($sessions->count() < 4 && !empty($topStyles)) {
            $styledSessions = Livesession::with(['user'])
                ->whereIn('status', ['live', 'scheduled'])
                ->whereNotIn('id', $sessions->pluck('id')->toArray())
                ->whereHas('user', function($q) use ($topStyles) {
                    $q->where(function($subQ) use ($topStyles) {
                        foreach ($topStyles as $style) {
                            $subQ->orWhere('art_style', 'like', "%{$style}%");
                        }
                    });
                })
                ->inRandomOrder()
                ->limit(4 - $sessions->count())
                ->get();
                
            $sessions = $sessions->concat($styledSessions);
        }

        // 3. Fallback to other sessions
        if ($sessions->count() < 4) {
            $otherSessions = Livesession::with(['user'])
                ->whereIn('status', ['live', 'scheduled'])
                ->whereNotIn('id', $sessions->pluck('id')->toArray())
                ->inRandomOrder()
                ->limit(4 - $sessions->count())
                ->get();

            $sessions = $sessions->concat($otherSessions);
        }

        return $sessions->map(function($session) {
            return [
                'id' => $session->id,
                'title' => $session->title,
                'artist' => "With " . ($session->user->display_name ?: $session->user->username ?: 'Artist'),
                'image' => $session->stream_url ?? null,
                'status' => $session->status,
                'scheduled_at' => $session->started_at ? $session->started_at->toIso8601String() : null,
            ];
        });
    }

    /**
     * Get all artists for the "Discover All Artists" page.
     */
    public function artists(Request $request)
    {
        try {
            $user = Auth::user();
            $userId = $user ? $user->id : null;

            $query = User::where('is_artist', true)
                ->where('id', '!=', $userId);

            // Filter by art_style if provided
            if ($request->has('art_style') && $request->art_style !== 'All') {
                $query->where('art_style', 'like', '%' . $request->art_style . '%');
            }

            if ($request->has('tag') && $request->tag !== 'All') {
                $query->whereJsonContains('mediums', $request->tag);
            }

            $artists = $query->withCount('followers')
                ->with(['sketchbooks' => function($q) {
                    $q->latest()->limit(3);
                }])
                ->paginate(12);

            $data = collect($artists->items())->map(function($artist) use ($userId) {
                return [
                    'id' => $artist->id,
                    'username' => $artist->username,
                    'display_name' => $artist->display_name,
                    'name' => $artist->display_name ?: $artist->username ?: 'Artist',
                    'image' => $artist->avatar_url,
                    'followers_count' => $artist->followers_count,
                    'is_following' => $userId ? $artist->followers()->where('follower_id', $userId)->exists() : false,
                    'latest_works' => $artist->sketchbooks->map(function($sb) {
                        return $sb->cover_image_url;
                    }),
                    'art_style' => $artist->art_style,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'meta' => [
                    'current_page' => $artists->currentPage(),
                    'last_page' => $artists->lastPage(),
                    'total' => $artists->total(),
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load artists: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Get sketchbooks filtered by technique tag.
     */
    public function sketchbooksByTechnique(Request $request)
    {
        try {
            $user = Auth::user();
            $userId = $user ? $user->id : null;
            $technique = $request->input('technique');

            $query = Sketchbook::query()
                ->where('visibility', 'public')
                ->with(['user:id,username,display_name,avatar_url']);

            // Filter by technique tag if provided (case-insensitive)
            if ($technique && $technique !== 'All') {
                $query->whereRaw('LOWER(JSON_EXTRACT(technique_tags, "$")) LIKE ?', ['%' . strtolower($technique) . '%']);
            }

            $sketchbooks = $query->latest()
                ->paginate(12);

            $fallbacks = [
                'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800',
                'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
            ];

            $data = collect($sketchbooks->items())->map(function($sketchbook) use ($fallbacks, $userId) {
                $randomFallback = $fallbacks[$sketchbook->id % count($fallbacks)];
                
                // Check if user has liked this sketchbook
                $isLiked = $userId ? \App\Models\Like::where('user_id', $userId)
                    ->where('sketchbook_id', $sketchbook->id)
                    ->exists() : false;

                return [
                    'id' => $sketchbook->id,
                    'title' => $sketchbook->title,
                    'cover_image' => $sketchbook->cover_image_url ?? $randomFallback,
                    'artist' => $sketchbook->user->display_name ?: $sketchbook->user->username,
                    'artist_id' => $sketchbook->user_id,
                    'artist_username' => $sketchbook->user->username,
                    'artist_avatar' => $sketchbook->user->avatar_url,
                    'technique_tags' => $sketchbook->technique_tags ?? [],
                    'is_liked' => $isLiked,
                ];
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'meta' => [
                    'current_page' => $sketchbooks->currentPage(),
                    'last_page' => $sketchbooks->lastPage(),
                    'total' => $sketchbooks->total(),
                ]
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to load sketchbooks: ' . $e->getMessage()
            ], 500);
        }
    }
}
