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
use App\Support\YoutubeUrl;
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

    private const FEATURED_TECHNIQUE_PRIORITY = ['Pen', 'Watercolor', 'Pencil'];

    private const FALLBACK_TECHNIQUE_TAGS = ['Pen', 'Watercolor', 'Pencil', 'Digital', 'Ink'];

    /**
     * Batched featured techniques for the landing discover section.
     */
    public function discover(Request $request)
    {
        try {
            $limit = min(6, max(1, (int) $request->query('limit', 3)));
            $tags = $this->getTrendingTechniqueTags(12);
            $featured = $this->pickFeaturedTechniqueTags($tags, $limit);
            $fallbacks = self::COVER_FALLBACKS;

            $cards = [];
            foreach ($featured as $index => $tag) {
                $query = Sketchbook::query()
                    ->where('visibility', 'public')
                    ->where('is_archived', false);

                $this->applyTechniqueTagFilter($query, $tag);

                $count = (clone $query)->count();
                $cover = (clone $query)
                    ->orderByDesc('views_count')
                    ->orderByDesc('likes_count')
                    ->value('cover_image_url');

                $cards[] = [
                    'key' => $tag,
                    'label' => $tag,
                    'count' => $count,
                    'cover_image' => $cover ?? $fallbacks[$index % count($fallbacks)],
                ];
            }

            return response()->json([
                'success' => true,
                'cards' => $cards,
            ]);
        } catch (\Exception $e) {
            \Log::error('Error in LandingController@discover: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'cards' => [],
            ], 500);
        }
    }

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

            $dismissedIds = $this->parseIdList($request->query('dismissed'));
            if (!empty($dismissedIds)) {
                $context = $this->buildUserInteractionContext($user->id);
                $payload['recommendedForUser'] = $this->getRecommendations(
                    $user->id,
                    $context,
                    $dismissedIds
                );
            }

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
            'continueWhereYouLeftOff' => $this->getContinueSection(
                $userId,
                $context['liked_sketchbook_ids'],
                $context['listed_sketchbook_ids']
            ),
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

        $listedSketchbookIds = \App\Models\LibraryListItem::whereHas('libraryList', function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })->pluck('sketchbook_id')->unique()->all();
        $listedSketchbookSet = array_flip($listedSketchbookIds);

        $likedArtistIds = Like::where('likes.user_id', $userId)
            ->join('sketchbooks', 'likes.sketchbook_id', '=', 'sketchbooks.id')
            ->pluck('sketchbooks.user_id')
            ->unique()
            ->values()
            ->toArray();

        $viewedArtistIds = SketchbookView::where('sketchbook_views.user_id', $userId)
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

        $topStyles = $this->extractTopStyles($interactedIds);

        return [
            'followed_ids' => $followedIds,
            'followed_set' => $followedSet,
            'liked_sketchbook_ids' => $likedSketchbookSet,
            'listed_sketchbook_ids' => $listedSketchbookSet,
            'interacted_ids' => $interactedIds,
            'excluded_ids' => array_values(array_unique(array_merge($interactedIds, [$userId]))),
            'top_styles' => $topStyles,
        ];
    }

    /**
     * Pull style keywords from artists the user has engaged with.
     */
    private function extractTopStyles(array $userIds, int $limit = 3): array
    {
        if (empty($userIds)) {
            return [];
        }

        $styles = User::whereIn('id', $userIds)
            ->whereNotNull('art_style')
            ->where('art_style', '!=', '')
            ->pluck('art_style')
            ->all();

        $tokenCounts = [];
        foreach ($styles as $style) {
            foreach ($this->extractStyleTokens($style) as $token) {
                $tokenCounts[$token] = ($tokenCounts[$token] ?? 0) + 1;
            }
        }

        arsort($tokenCounts);

        return array_slice(array_keys($tokenCounts), 0, $limit);
    }

    private function extractStyleTokens(?string $artStyle): array
    {
        if (!$artStyle) {
            return [];
        }

        $tokens = [];
        foreach (preg_split('/[,|\/&]+/', $artStyle) as $part) {
            $token = trim($part);
            if ($token !== '') {
                $tokens[] = ucwords(strtolower($token));
            }
        }

        return array_values(array_unique($tokens));
    }

    private function getContinueSection(int $userId, array $likedSketchbookSet, array $listedSketchbookSet): array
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
            ->map(function ($view) use ($likedSketchbookSet, $listedSketchbookSet) {
                $fallbacks = self::COVER_FALLBACKS;
                $randomFallback = $fallbacks[$view->sketchbook_id % count($fallbacks)];
                $pageCount = max(1, (int) ($view->sketchbook->pages_count ?? 0));
                $lastOrder = $view->lastPage?->order_index ?? 0;
                $progressPercent = (int) round((($lastOrder + 1) / $pageCount) * 100);
                $isLiked = isset($likedSketchbookSet[$view->sketchbook_id]);
                $inList = isset($listedSketchbookSet[$view->sketchbook_id]);

                return [
                    'sketchbook_id' => $view->sketchbook_id,
                    'title' => $view->sketchbook->title,
                    'image' => $view->sketchbook->cover_image_url ?? $randomFallback,
                    'last_viewed_at' => $view->updated_at?->toIso8601String() ?? null,
                    'artist' => $view->sketchbook->user->display_name ?: $view->sketchbook->user->username,
                    'artist_username' => $view->sketchbook->user->username,
                    'is_liked' => $isLiked,
                    'is_saved' => $isLiked || $inList,
                    'progress_percent' => min(100, max(0, $progressPercent)),
                    'last_page_id' => $view->last_page_id,
                ];
            })
            ->values()
            ->all();
    }

    private function getRecommendations(int $userId, array $context, array $extraExcluded = []): array
    {
        $followedSet = $context['followed_set'];
        $followedIds = $context['followed_ids'];
        $topStyles = $context['top_styles'];

        // Only hide artists the user already follows, themselves, or explicitly dismisses.
        $excludedIds = array_values(array_unique(array_merge(
            [$userId],
            $followedIds,
            $extraExcluded
        )));

        if (empty($context['interacted_ids'])) {
            return User::where('is_artist', true)
                ->whereNotIn('id', $excludedIds)
                ->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->limit(4)
                ->get()
                ->map(fn ($artist) => $this->formatArtist($artist, $followedSet))
                ->all();
        }

        $recommendations = collect();

        // Artists followed by people you follow (common follows / social graph).
        if (!empty($followedIds)) {
            $socialArtists = User::where('is_artist', true)
                ->whereNotIn('id', $excludedIds)
                ->whereHas('followers', function ($q) use ($followedIds) {
                    $q->whereIn('follower_id', $followedIds);
                })
                ->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->limit(2)
                ->get();

            $recommendations = $recommendations->concat($socialArtists);
            $excludedIds = array_values(array_unique(array_merge(
                $excludedIds,
                $socialArtists->pluck('id')->all()
            )));
        }

        // Artists sharing the same art style as people you've engaged with.
        if (!empty($topStyles) && $recommendations->count() < 4) {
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
                ->limit(4 - $recommendations->count())
                ->get();

            $recommendations = $recommendations->concat($styledArtists);
            $excludedIds = array_values(array_unique(array_merge(
                $excludedIds,
                $styledArtists->pluck('id')->all()
            )));
        }

        if ($recommendations->count() < 4) {
            $fill = User::where('is_artist', true)
                ->whereNotIn('id', $excludedIds)
                ->withCount('followers')
                ->orderByDesc('followers_count')
                ->orderByDesc('id')
                ->limit(4 - $recommendations->count())
                ->get();
            $recommendations = $recommendations->concat($fill);
        }

        return $recommendations
            ->take(4)
            ->map(fn ($artist) => $this->formatArtist($artist, $followedSet))
            ->values()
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
        return YoutubeUrl::thumbnailUrl($session->stream_url)
            ?? ($session->stream_url && $this->looksLikeImageUrl($session->stream_url) ? $session->stream_url : null)
            ?? $session->user->avatar_url ?? null;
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

    private function parseIdList(?string $value): array
    {
        if (!$value) {
            return [];
        }

        return collect(explode(',', $value))
            ->map(fn ($id) => (int) trim($id))
            ->filter(fn ($id) => $id > 0)
            ->unique()
            ->values()
            ->all();
    }

    private function getTrendingTechniqueTags(int $limit = 12): array
    {
        $sketchbooks = Sketchbook::where('visibility', 'public')
            ->where('is_archived', false)
            ->whereNotNull('technique_tags')
            ->pluck('technique_tags');

        $tagCounts = [];
        foreach ($sketchbooks as $tags) {
            if (is_string($tags)) {
                $decoded = json_decode($tags, true);
                $tags = is_array($decoded) ? $decoded : [];
            }
            if (!is_array($tags)) {
                continue;
            }
            foreach ($tags as $tag) {
                $tag = trim((string) $tag);
                if ($tag !== '') {
                    $canonical = ucfirst(strtolower($tag));
                    $tagCounts[$canonical] = ($tagCounts[$canonical] ?? 0) + 1;
                }
            }
        }

        arsort($tagCounts);

        return array_keys(array_slice($tagCounts, 0, $limit));
    }

    private function pickFeaturedTechniqueTags(array $apiTags, int $limit): array
    {
        $source = !empty($apiTags) ? $apiTags : self::FALLBACK_TECHNIQUE_TAGS;
        $byLower = [];
        foreach ($source as $tag) {
            $byLower[strtolower($tag)] = $tag;
        }

        $picked = [];
        foreach (self::FEATURED_TECHNIQUE_PRIORITY as $preferred) {
            $match = $byLower[strtolower($preferred)] ?? null;
            if ($match && !in_array($match, $picked, true)) {
                $picked[] = $match;
            }
        }

        foreach ($source as $tag) {
            if (count($picked) >= $limit) {
                break;
            }
            if (!in_array($tag, $picked, true)) {
                $picked[] = $tag;
            }
        }

        foreach (self::FALLBACK_TECHNIQUE_TAGS as $tag) {
            if (count($picked) >= $limit) {
                break;
            }
            if (!in_array($tag, $picked, true)) {
                $picked[] = $tag;
            }
        }

        return array_slice($picked, 0, $limit);
    }

    private function applyTechniqueTagFilter($query, string $technique): void
    {
        $needle = strtolower(trim($technique));
        if ($needle === '' || $needle === 'all') {
            return;
        }

        $like = '%' . $needle . '%';
        $jsonLike = '%"' . $needle . '"%';

        $query->where(function ($q) use ($like, $jsonLike) {
            $q->whereRaw('LOWER(JSON_EXTRACT(technique_tags, "$")) LIKE ?', [$like])
              ->orWhereRaw('LOWER(technique_tags) LIKE ?', [$jsonLike]);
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
