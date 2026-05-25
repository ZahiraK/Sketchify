<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;

use App\Models\Sketchbook;
use App\Models\User;
use App\Models\Follow;
use App\Models\Like;
use App\Models\LiveSession;
use App\Models\SketchbookView;
use App\Support\LandingCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;

class LandingController extends Controller
{
    private const COVER_FALLBACKS = [
        'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
    ];

    /**
     * Get data for the user landing page.
     */
    public function index(Request $request)
    {
        try {
            $user = Auth::user();
            $cacheKey = LandingCache::key($user->id);

            $payload = Cache::remember($cacheKey, 90, function () use ($user) {
                return $this->buildLandingPayload($user->id);
            });

            return response()->json([
                'success' => true,
                ...$payload,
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

    private function buildLandingPayload(int $userId): array
    {
        $context = $this->buildUserInteractionContext($userId);

        return [
            'continueWhereYouLeftOff' => $this->getContinueSection($userId, $context['liked_sketchbook_ids']),
            'recommendedForUser' => $this->getRecommendations($userId, $context),
            'liveSessions' => $this->getLiveSessions($context),
        ];
    }

    /**
     * Load follows, likes, and style preferences once for landing sections.
     */
    private function buildUserInteractionContext(int $userId): array
    {
        $followedIds = Follow::where('follower_id', $userId)->pluck('followed_id')->toArray();
        $followedSet = array_flip($followedIds);

        $likedSketchbookIds = Like::where('user_id', $userId)->pluck('sketchbook_id')->toArray();
        $likedSketchbookSet = array_flip($likedSketchbookIds);

        $likedArtistIds = Like::where('likes.user_id', $userId)
            ->join('sketchbooks', 'likes.sketchbook_id', '=', 'sketchbooks.id')
            ->pluck('sketchbooks.user_id')
            ->unique()
            ->values()
            ->toArray();

        $viewedArtistIds = SketchbookView::where('user_id', $userId)
            ->join('sketchbooks', 'sketchbook_views.sketchbook_id', '=', 'sketchbooks.id')
            ->pluck('sketchbooks.user_id')
            ->unique()
            ->values()
            ->toArray();

        $interactedIds = array_values(array_unique(array_merge(
            $followedIds,
            $likedArtistIds,
            $viewedArtistIds
        )));

        $topStyles = [];
        if (!empty($interactedIds)) {
            $preferredStyles = User::whereIn('id', $interactedIds)
                ->whereNotNull('art_style')
                ->pluck('art_style')
                ->toArray();

            $styleCounts = array_count_values($preferredStyles);
            arsort($styleCounts);
            $topStyles = array_slice(array_keys($styleCounts), 0, 2);
        }

        return [
            'followed_ids' => $followedIds,
            'followed_set' => $followedSet,
            'liked_sketchbook_ids' => $likedSketchbookSet,
            'interacted_ids' => $interactedIds,
            'excluded_ids' => array_values(array_unique(array_merge($interactedIds, [$userId]))),
            'top_styles' => $topStyles,
        ];
    }

    private function getContinueSection(int $userId, array $likedSketchbookSet): array
    {
        return SketchbookView::with([
                'sketchbook' => fn ($q) => $q
                    ->select('id', 'title', 'cover_image_url', 'user_id', 'is_archived', 'visibility')
                    ->withCount('pages'),
                'sketchbook.user:id,username,display_name',
                'lastPage:id,order_index',
            ])
            ->accessibleSketchbooks($userId)
            ->where('user_id', $userId)
            ->orderBy('updated_at', 'desc')
            ->limit(12)
            ->get()
            ->filter(fn ($view) => $view->sketchbook !== null)
            ->take(4)
            ->map(function ($view) use ($likedSketchbookSet) {
                $fallbacks = self::COVER_FALLBACKS;
                $randomFallback = $fallbacks[$view->sketchbook_id % count($fallbacks)];
                $pageCount = max(1, (int) ($view->sketchbook->pages_count ?? 0));
                $lastOrder = $view->lastPage?->order_index ?? 0;
                $progressPercent = (int) round((($lastOrder + 1) / $pageCount) * 100);

                return [
                    'sketchbook_id' => $view->sketchbook_id,
                    'title' => $view->sketchbook->title,
                    'image' => $view->sketchbook->cover_image_url ?? $randomFallback,
                    'last_viewed_at' => $view->updated_at?->toIso8601String() ?? null,
                    'artist' => $view->sketchbook->user->display_name ?: $view->sketchbook->user->username,
                    'artist_username' => $view->sketchbook->user->username,
                    'is_liked' => isset($likedSketchbookSet[$view->sketchbook_id]),
                    'progress_percent' => min(100, max(0, $progressPercent)),
                    'last_page_id' => $view->last_page_id,
                ];
            })
            ->values()
            ->all();
    }

    private function getRecommendations(int $userId, array $context): array
    {
        $followedSet = $context['followed_set'];
        $interactedIds = $context['interacted_ids'];
        $excludedIds = $context['excluded_ids'];
        $topStyles = $context['top_styles'];

        if (empty($interactedIds)) {
            return User::where('is_artist', true)
                ->where('id', '!=', $userId)
                ->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->limit(4)
                ->get()
                ->map(fn ($artist) => $this->formatArtist($artist, $followedSet))
                ->all();
        }

        $styledArtists = collect();
        if (!empty($topStyles)) {
            $styledArtists = User::where('is_artist', true)
                ->whereNotIn('id', $excludedIds)
                ->where(function ($q) use ($topStyles) {
                    foreach ($topStyles as $style) {
                        $q->orWhere('art_style', 'like', "%{$style}%");
                    }
                })
                ->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->limit(2)
                ->get();
        }

        $excludeForSocial = array_merge($excludedIds, $styledArtists->pluck('id')->toArray());

        $socialArtists = User::where('is_artist', true)
            ->whereNotIn('id', $excludeForSocial)
            ->whereHas('followers', function ($q) use ($context) {
                $q->whereIn('follower_id', $context['followed_ids']);
            })
            ->withCount('followers')
            ->orderByDesc('followers_count')
            ->orderByDesc('id')
            ->limit(2)
            ->get();

        $recommendations = $styledArtists->concat($socialArtists);

        if ($recommendations->count() < 4) {
            $fill = User::where('is_artist', true)
                ->whereNotIn('id', array_merge($excludedIds, $recommendations->pluck('id')->toArray()))
                ->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->limit(4 - $recommendations->count())
                ->get();
            $recommendations = $recommendations->concat($fill);
        }

        return $recommendations
            ->map(fn ($artist) => $this->formatArtist($artist, $followedSet))
            ->all();
    }

    private function formatArtist(User $artist, array $followedSet): array
    {
        return [
            'id' => $artist->id,
            'username' => $artist->username,
            'name' => $artist->display_name ?: $artist->username ?: 'Artist',
            'image' => $artist->avatar_url,
            'is_following' => isset($followedSet[$artist->id]),
            'followers_count' => $artist->followers_count,
        ];
    }

    private function getLiveSessions(array $context): array
    {
        $interactedIds = $context['interacted_ids'];
        $topStyles = $context['top_styles'];

        $sessions = collect();

        if (!empty($interactedIds)) {
            $sessions = LiveSession::with(['user:id,username,display_name,avatar_url'])
                ->whereIn('status', ['live', 'scheduled'])
                ->whereIn('user_id', $interactedIds)
                ->orderByRaw("FIELD(status, 'live', 'scheduled')")
                ->orderBy('started_at', 'asc')
                ->limit(4)
                ->get();
        }

        if ($sessions->count() < 4 && !empty($topStyles)) {
            $styledSessions = LiveSession::with(['user:id,username,display_name,avatar_url'])
                ->whereIn('status', ['live', 'scheduled'])
                ->whereNotIn('id', $sessions->pluck('id')->toArray())
                ->whereHas('user', function ($q) use ($topStyles) {
                    $q->where(function ($subQ) use ($topStyles) {
                        foreach ($topStyles as $style) {
                            $subQ->orWhere('art_style', 'like', "%{$style}%");
                        }
                    });
                })
                ->orderByRaw("FIELD(status, 'live', 'scheduled')")
                ->orderBy('started_at', 'asc')
                ->limit(4 - $sessions->count())
                ->get();

            $sessions = $sessions->concat($styledSessions);
        }

        if ($sessions->count() < 4) {
            $otherSessions = LiveSession::with(['user:id,username,display_name,avatar_url'])
                ->whereIn('status', ['live', 'scheduled'])
                ->whereNotIn('id', $sessions->pluck('id')->toArray())
                ->orderByRaw("FIELD(status, 'live', 'scheduled')")
                ->orderBy('started_at', 'asc')
                ->limit(4 - $sessions->count())
                ->get();

            $sessions = $sessions->concat($otherSessions);
        }

        return $sessions->map(function ($session) {
            return [
                'id' => $session->id,
                'title' => $session->title,
                'artist' => 'With ' . ($session->user->display_name ?: $session->user->username ?: 'Artist'),
                'image' => $this->resolveSessionImage($session),
                'status' => $session->status,
                'scheduled_at' => $session->started_at ? $session->started_at->toIso8601String() : null,
            ];
        })->all();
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

            if ($request->filled('search')) {
                $search = $request->search;
                $query->where(function ($q) use ($search) {
                    $q->where('display_name', 'like', "%{$search}%")
                      ->orWhere('username', 'like', "%{$search}%");
                });
            }

            $styleFilter = $request->input('art_style') ?: $request->input('category');
            if ($styleFilter && $styleFilter !== 'All') {
                $query->where('art_style', 'like', '%' . $styleFilter . '%');
            }

            $mediumFilter = $request->input('tag') ?: $request->input('medium');
            if ($mediumFilter && $mediumFilter !== 'All') {
                $query->where(function ($q) use ($mediumFilter) {
                    $q->whereJsonContains('mediums', $mediumFilter)
                      ->orWhere('mediums', 'like', '%' . $mediumFilter . '%');
                });
            }

            if ($request->boolean('personalized') && $userId) {
                $context = $this->buildUserInteractionContext($userId);
                $query->whereNotIn('id', $context['excluded_ids']);

                $topStyles = $context['top_styles'];
                if (!empty($topStyles)) {
                    $query->orderByRaw(
                        '(' . implode(' + ', array_fill(0, count($topStyles), 'CASE WHEN art_style LIKE ? THEN 1 ELSE 0 END')) . ') DESC',
                        array_map(fn ($style) => '%' . $style . '%', $topStyles)
                    );
                }
            }

            $artists = $query->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->with(['sketchbooks' => function ($q) {
                    $q->latest()->limit(3);
                }])
                ->paginate(12);

            $followedSet = [];
            if ($userId) {
                $followedSet = array_flip(
                    Follow::where('follower_id', $userId)->pluck('followed_id')->toArray()
                );
            }

            $data = collect($artists->items())->map(function ($artist) use ($followedSet) {
                return [
                    'id'              => $artist->id,
                    'username'        => $artist->username,
                    'display_name'    => $artist->display_name,
                    'name'            => $artist->display_name ?: $artist->username ?: 'Artist',
                    'image'           => $artist->avatar_url,
                    'followers_count' => $artist->followers_count,
                    'is_following'    => isset($followedSet[$artist->id]),
                    'latest_works'    => $artist->sketchbooks->map(fn ($sb) => $sb->cover_image_url),
                    'art_style'       => $artist->art_style,
                ];
            });

            return response()->json([
                'success' => true,
                'data'    => $data,
                'meta'    => [
                    'current_page' => $artists->currentPage(),
                    'last_page'    => $artists->lastPage(),
                    'total'        => $artists->total(),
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
     * Return distinct art styles from real artists (for dynamic filter pills).
     */
    public function categories()
    {
        try {
            $styles = User::where('is_artist', true)
                ->whereNotNull('art_style')
                ->where('art_style', '!=', '')
                ->pluck('art_style')
                ->flatMap(fn ($s) => array_map('trim', explode(',', $s)))
                ->map(fn ($s) => ucfirst(strtolower($s)))
                ->unique()
                ->sort()
                ->values();

            return response()->json(['success' => true, 'categories' => $styles]);

        } catch (\Exception $e) {
            return response()->json(['success' => false, 'categories' => []], 500);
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

            if ($technique && $technique !== 'All') {
                $query->whereRaw('LOWER(JSON_EXTRACT(technique_tags, "$")) LIKE ?', ['%' . strtolower($technique) . '%']);
            }

            $sketchbooks = $query->latest()
                ->paginate(12);

            $likedSet = [];
            if ($userId) {
                $likedSet = array_flip(
                    Like::where('user_id', $userId)->pluck('sketchbook_id')->toArray()
                );
            }

            $fallbacks = self::COVER_FALLBACKS;

            $data = collect($sketchbooks->items())->map(function ($sketchbook) use ($fallbacks, $likedSet) {
                $randomFallback = $fallbacks[$sketchbook->id % count($fallbacks)];

                return [
                    'id' => $sketchbook->id,
                    'title' => $sketchbook->title,
                    'cover_image' => $sketchbook->cover_image_url ?? $randomFallback,
                    'artist' => $sketchbook->user->display_name ?: $sketchbook->user->username,
                    'artist_id' => $sketchbook->user_id,
                    'artist_username' => $sketchbook->user->username,
                    'artist_avatar' => $sketchbook->user->avatar_url,
                    'technique_tags' => $sketchbook->technique_tags ?? [],
                    'is_liked' => isset($likedSet[$sketchbook->id]),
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
