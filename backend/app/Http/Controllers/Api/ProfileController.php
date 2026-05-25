<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Sketchbook;
use App\Models\Follow;
use App\Models\Review;
use App\Models\Purchase;
use App\Models\BlockedUser;
use App\Models\SketchbookView;
use App\Support\LandingCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ProfileController extends Controller
{
    public function show(Request $request, string $username)
    {
        $artist = User::where('username', $username)
            ->firstOrFail();

        // Stats
        $followersCount  = DB::table('follows')->where('followed_id', $artist->id)->count();
        $followingCount  = DB::table('follows')->where('follower_id', $artist->id)->count();
        $sketchbookCount = Sketchbook::where('user_id', $artist->id)
            ->where('visibility', 'public')
            ->where('is_archived', false)
            ->count();
        $totalLikes = DB::table('likes')
            ->whereIn('sketchbook_id', function ($q) use ($artist) {
                $q->select('id')->from('sketchbooks')->where('user_id', $artist->id);
            })->count();
        $avgRating = Review::whereHas('sketchbook', fn($q) => $q->where('user_id', $artist->id))
            ->avg('rating');

        $salesCount = DB::table('transactions')
            ->where('seller_id', $artist->id)
            ->where('status', 'completed')
            ->count();

        $isFollowing  = false;
        $isOwnProfile = false;
        $followsYou   = false;
        $viewer = auth('sanctum')->user();
        if ($viewer) {
            $isOwnProfile = $viewer->id === $artist->id;
            $isFollowing  = DB::table('follows')
                ->where('follower_id', $viewer->id)
                ->where('followed_id', $artist->id)
                ->exists();
            $followsYou = DB::table('follows')
                ->where('follower_id', $artist->id)
                ->where('followed_id', $viewer->id)
                ->exists();
        }

        // ── Social links privacy guard ────────────────────────────────────────
        // social_links is a JSON column cast to array. It contains the links
        // plus an `isPublic` boolean set during onboarding / settings.
        // We only expose the links to viewers when isPublic === true,
        // OR when the viewer is the owner of the profile (so they can see their
        // own links regardless, e.g. in the Edit Profile preview).
        $rawSocials    = $artist->social_links ?? [];
        $socialsPublic = (bool) ($rawSocials['isPublic'] ?? true);

        if ($isOwnProfile || $socialsPublic) {
            // Strip the isPublic flag — it's internal metadata, not a link
            $exposedSocials = array_filter(
                $rawSocials,
                fn($key) => $key !== 'isPublic',
                ARRAY_FILTER_USE_KEY
            );
        } else {
            // Private — return an empty object so the frontend renders nothing
            $exposedSocials = [];
        }

        return response()->json([
            'id'           => $artist->id,
            'username'     => $artist->username,
            'display_name' => $artist->display_name,
            'bio'          => $artist->bio,
            'location'     => $artist->location,
            'avatar_url'   => $artist->avatar_url,
            'studio_name'  => $artist->studio_name,
            'brand_color'  => $artist->brand_color ?? '#6366F1',
            'art_style'    => $artist->art_style,
            'mediums'      => $artist->mediums ?? [],
            'social_links' => $exposedSocials,
            'is_verified'  => $artist->is_verified,
            'is_artist'    => $artist->is_artist,
            'account_plan' => $artist->account_plan,
            'stats'        => [
                'followers'       => $this->formatCount($followersCount),
                'followers_count' => $followersCount,
                'following'       => $this->formatCount($followingCount),
                'sketchbooks'     => $sketchbookCount,
                'total_likes'     => $this->formatCount($totalLikes),
                'sales'           => $this->formatCount($salesCount),
                'avg_rating'      => $avgRating ? round($avgRating, 1) : null,
            ],
            'is_following'   => $isFollowing,
            'follows_you'    => $followsYou,
            'is_own_profile' => $isOwnProfile,
        ]);
    }

    /**
     * GET /api/profile/:username/sketchbooks?page=1&tab=sketchbooks
     * Public — returns paginated public sketchbooks.
     */
    public function sketchbooks(Request $request, string $username)
    {
        $artist = User::where('username', $username)->firstOrFail();

        $query = Sketchbook::where('user_id', $artist->id)
            ->where('visibility', 'public')
            ->where('is_archived', false)
            ->with(['user:id,username'])
            ->withCount('pages')
            ->withCount('likes')
            ->orderBy('last_opened_at', 'desc');

        if ($request->get('tab') === 'prints') {
            $query->where('is_for_sale', true);
        }

        $sketchbooks = $query->paginate(15);

        $sketchbooks->getCollection()->transform(fn($s) => [
            'id'          => $s->id,
            'title'       => $s->title,
            'description' => $s->description,
            'artist'      => $s->user ? ['username' => $s->user->username] : ['username' => $artist->username],
            'cover'       => [
                'image' => $s->cover_image_url,
                'color' => $s->cover_color ?? '#3B82F6',
            ],
            'page_count'  => $s->pages_count,
            'likes_count' => $s->likes_count,
            'price'       => $s->price,
            'is_for_sale' => $s->is_for_sale,
            'category'    => $s->category,
            'updated_at'  => $s->updated_at->diffForHumans(),
            'created_at'  => $s->created_at->diffForHumans(),
        ]);

        return response()->json($sketchbooks);
    }

    /**
     * GET /api/profile/:username/sketchbooks/:id
     * Public — returns full sketchbook details + pages.
     * Enforces the Paywall preview limit (first 3 pages max).
     */
    public function sketchbookShow(Request $request, string $username, int $id)
    {
        $artist = User::where('username', $username)->firstOrFail();
        $viewer = auth('sanctum')->user();

        $query = Sketchbook::where('user_id', $artist->id)
            ->withCount('pages');

        if (!$viewer || $viewer->id !== $artist->id) {
            $query->where('visibility', 'public')
                  ->where('is_archived', false);
        }

        $sketchbook = $query->findOrFail($id);

        $sketchbook->increment('views_count');

        // Fetch all processing or completed pages
        $allPages = $sketchbook->pages()
            ->where('is_visible', true)
            ->orderBy('order_index')
            ->get();

        // ── All visible pages for public/owner access (no reader paywall) ─────
        $displayedPages = $allPages;

        $ownedLicenses = [];
        if ($viewer && $viewer->id !== $artist->id) {
            $ownedLicenses = Purchase::ownedLicensesFor($viewer->id, $sketchbook->id);
        }

        if ($viewer) {
            $firstPageId = $displayedPages->first()?->id;
            $view = SketchbookView::firstOrNew([
                'user_id' => $viewer->id,
                'sketchbook_id' => $sketchbook->id,
            ]);

            if (!$view->exists) {
                $view->last_page_id = $firstPageId;
                $view->save();
            } else {
                $view->touch();
            }

            LandingCache::forget($viewer->id);
        }

        $isLiked = false;
        $resumePageId = null;
        if ($viewer) {
            $isLiked = DB::table('likes')
                ->where('user_id', $viewer->id)
                ->where('sketchbook_id', $sketchbook->id)
                ->exists();

            $resumePageId = SketchbookView::where('user_id', $viewer->id)
                ->where('sketchbook_id', $sketchbook->id)
                ->value('last_page_id');
        }

        $formattedPages = $displayedPages->map(fn($page) => [
            'id'          => $page->id,
            'order_index' => $page->order_index,
            'is_starred'  => $page->is_starred,
            'thumbnail'   => $page->image_url_thumbnail,
            'display'     => $page->display_image,
            'ai_status'   => $page->ai_status,
        ]);

        return response()->json([
            'sketchbook'   => [
                'id'             => $sketchbook->id,
                'title'          => $sketchbook->title,
                'description'    => $sketchbook->description,
                'cover'          => [
                    'image' => $sketchbook->cover_image_url,
                    'color' => $sketchbook->cover_color ?? '#3B82F6',
                ],
                'page_count'     => $sketchbook->pages_count,
                'views_count'    => $sketchbook->views_count,
                'likes_count'    => $sketchbook->likes_count,
                'price'          => $sketchbook->price,
                'price_personal' => $sketchbook->price_personal,
                'price_commercial' => $sketchbook->price_commercial,
                'is_for_sale'    => $sketchbook->is_for_sale,
                'category'       => $sketchbook->category,
                'technique_tags' => $sketchbook->technique_tags ?? [],
                'paper_format'   => $sketchbook->paper_format,
                'allow_comments' => $sketchbook->allow_comments ?? true,
                'updated_at'     => $sketchbook->updated_at->diffForHumans(),
            ],
            'pages'          => $formattedPages,
            'is_paywalled'   => false,
            'owned_licenses' => $ownedLicenses,
            'is_liked'       => $isLiked,
            'resume_page_id' => $resumePageId,
            'artist'       => [
                'id'           => $artist->id,
                'username'     => $artist->username,
                'display_name' => $artist->display_name,
                'avatar_url'   => $artist->avatar_url,
                'brand_color'  => $artist->brand_color ?? '#6366F1',
            ],
        ]);
    }

    /**
     * GET /api/profile/:username/reviews?page=1
     * Public — returns paginated reviews for this artist's sketchbooks.
     */
    public function reviews(Request $request, string $username)
    {
        $artist = User::where('username', $username)->firstOrFail();

        $reviews = Review::whereHas(
            'sketchbook',
            fn($q) => $q->where('user_id', $artist->id)->where('visibility', 'public')
        )
            ->with([
                'reviewer:id,username,display_name,avatar_url',
                'sketchbook:id,title',
            ])
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        $reviews->getCollection()->transform(fn($r) => [
            'id'         => $r->id,
            'rating'     => $r->rating,
            'comment'    => $r->comment,
            'reviewer'   => [
                'username'     => $r->reviewer->username,
                'display_name' => $r->reviewer->display_name,
                'avatar_url'   => $r->reviewer->avatar_url,
            ],
            'sketchbook' => [
                'id'    => $r->sketchbook->id,
                'title' => $r->sketchbook->title,
            ],
            'created_at' => $r->created_at->diffForHumans(),
        ]);

        return response()->json($reviews);
    }

    /**
     * POST /api/profile/:username/follow
     * Protected — toggles follow/unfollow.
     */
    public function follow(Request $request, string $username)
    {
        $artist = User::where('username', $username)
            ->where('is_artist', true)
            ->firstOrFail();

        $viewer = $request->user();

        // Can't follow yourself
        if ($viewer->id === $artist->id) {
            return response()->json(['message' => 'You cannot follow yourself.'], 422);
        }

        $existing = DB::table('follows')
            ->where('follower_id', $viewer->id)
            ->where('followed_id', $artist->id)
            ->first();

        if ($existing) {
            // Unfollow
            DB::table('follows')
                ->where('follower_id', $viewer->id)
                ->where('followed_id', $artist->id)
                ->delete();

            $isFollowing = false;
        } else {
            // Follow
            DB::table('follows')->insert([
                'follower_id' => $viewer->id,
                'followed_id' => $artist->id,
                'created_at'  => now(),
            ]);

            // Create notification for the artist
            \App\Models\Notification::create([
                'user_id' => $artist->id,
                'type'    => 'new_follower',
                'data'    => [
                    'follower_id'       => $viewer->id,
                    'follower_name'     => $viewer->display_name ?? $viewer->username,
                    'follower_username' => $viewer->username,
                    'follower_avatar'   => $viewer->avatar_url,
                    'from_user'         => $viewer->display_name ?? $viewer->username,
                    'from_user_id'      => $viewer->id,
                ],
            ]);

            $isFollowing = true;
        }

        $followersCount = DB::table('follows')
            ->where('followed_id', $artist->id)
            ->count();

        LandingCache::forget($viewer->id);

        return response()->json([
            'is_following'    => $isFollowing,
            'followers_count' => $followersCount,
            'followers'       => $this->formatCount($followersCount),
        ]);
    }

    /**
     * POST /api/follow/{id}/toggle
     * Protected — toggles follow/unfollow by User ID instead of username.
     */
    public function toggleFollowById(Request $request, int $id)
    {
        $artist = User::where('id', $id)
            ->where('is_artist', true)
            ->firstOrFail();

        $viewer = $request->user();

        if ($viewer->id === $artist->id) {
            return response()->json(['message' => 'You cannot follow yourself.'], 422);
        }

        $existing = DB::table('follows')
            ->where('follower_id', $viewer->id)
            ->where('followed_id', $artist->id)
            ->first();

        if ($existing) {
            DB::table('follows')
                ->where('follower_id', $viewer->id)
                ->where('followed_id', $artist->id)
                ->delete();
            $isFollowing = false;
        } else {
            DB::table('follows')->insert([
                'follower_id' => $viewer->id,
                'followed_id' => $artist->id,
                'created_at'  => now(),
            ]);

            \App\Models\Notification::create([
                'user_id' => $artist->id,
                'type'    => 'new_follower',
                'data'    => [
                    'follower_id'       => $viewer->id,
                    'follower_name'     => $viewer->display_name ?? $viewer->username,
                    'follower_username' => $viewer->username,
                    'follower_avatar'   => $viewer->avatar_url,
                    'from_user'         => $viewer->display_name ?? $viewer->username,
                    'from_user_id'      => $viewer->id,
                ],
            ]);

            $isFollowing = true;
        }

        $followersCount = DB::table('follows')
            ->where('followed_id', $artist->id)
            ->count();

        LandingCache::forget($viewer->id);

        return response()->json([
            'is_following'    => $isFollowing,
            'followers_count' => $followersCount,
            'followers'       => $this->formatCount($followersCount),
        ]);
    }

    // ── Like Toggle ───────────────────────────────────────────────────────────
    /**
     * POST /api/profile/:username/sketchbooks/:id/like
     * Protected — toggles a like on a public sketchbook.
     */
    public function likeToggle(Request $request, string $username, int $id)
    {
        $artist = User::where('username', $username)->firstOrFail();
        $viewer = $request->user();
        $query  = Sketchbook::where('user_id', $artist->id);

        if (!$viewer || $viewer->id !== $artist->id) {
            $query->where('visibility', 'public')->where('is_archived', false);
        }
        $sketchbook = $query->findOrFail($id);

        $existing = DB::table('likes')
            ->where('user_id', $viewer->id)
            ->where('sketchbook_id', $sketchbook->id)
            ->first();

        if ($existing) {
            DB::table('likes')
                ->where('user_id', $viewer->id)
                ->where('sketchbook_id', $sketchbook->id)
                ->delete();
            $sketchbook->decrement('likes_count');
            $isLiked = false;
        } else {
            DB::table('likes')->insert([
                'user_id'      => $viewer->id,
                'sketchbook_id'=> $sketchbook->id,
                'created_at'   => now(),
            ]);
            $sketchbook->increment('likes_count');
            $isLiked = true;

            if ($viewer->id !== $artist->id) {
                \App\Models\Notification::create([
                    'user_id' => $artist->id,
                    'type'    => 'sketchbook_like',
                    'data'    => [
                        'liker_id'         => $viewer->id,
                        'liker_name'       => $viewer->display_name ?? $viewer->username,
                        'liker_username'   => $viewer->username,
                        'from_user'        => $viewer->display_name ?? $viewer->username,
                        'from_user_id'     => $viewer->id,
                        'sketchbook_id'    => $sketchbook->id,
                        'sketchbook_title' => $sketchbook->title,
                        'artist_username'  => $artist->username,
                    ],
                ]);
            }
        }

        return response()->json([
            'is_liked'    => $isLiked,
            'likes_count' => $sketchbook->fresh()->likes_count,
        ]);
    }

    /**
     * GET /api/profile/:username/followers
     * Public — returns paginated list of users following this profile.
     */
    public function followers(Request $request, string $username)
    {
        $artist = User::where('username', $username)->firstOrFail();
        $viewer = auth('sanctum')->user();

        $followersQuery = DB::table('follows')
            ->join('users', 'follows.follower_id', '=', 'users.id')
            ->where('follows.followed_id', $artist->id)
            ->select('users.id', 'users.username', 'users.display_name', 'users.avatar_url')
            ->orderBy('follows.created_at', 'desc');

        $followers = $followersQuery->paginate(15);

        $followers->getCollection()->transform(function ($user) use ($viewer) {
            $isFollowing = false;
            if ($viewer) {
                // Determine if the viewer is following this follower
                $isFollowing = DB::table('follows')
                    ->where('follower_id', $viewer->id)
                    ->where('followed_id', $user->id)
                    ->exists();
            }
            return [
                'id'           => $user->id,
                'username'     => $user->username,
                'display_name' => $user->display_name,
                'avatar_url'   => $user->avatar_url,
                'is_following' => $isFollowing,
            ];
        });

        return response()->json($followers);
    }

    /**
     * GET /api/profile/:username/following
     * Public — returns paginated list of users this profile is following.
     */
    public function following(Request $request, string $username)
    {
        $artist = User::where('username', $username)->firstOrFail();
        $viewer = auth('sanctum')->user();

        $followingQuery = DB::table('follows')
            ->join('users', 'follows.followed_id', '=', 'users.id')
            ->where('follows.follower_id', $artist->id)
            ->select('users.id', 'users.username', 'users.display_name', 'users.avatar_url')
            ->orderBy('follows.created_at', 'desc');

        $following = $followingQuery->paginate(15);

        $following->getCollection()->transform(function ($user) use ($viewer) {
            $isFollowing = false;
            if ($viewer) {
                // Determine if the viewer is following this user
                $isFollowing = DB::table('follows')
                    ->where('follower_id', $viewer->id)
                    ->where('followed_id', $user->id)
                    ->exists();
            }
            return [
                'id'           => $user->id,
                'username'     => $user->username,
                'display_name' => $user->display_name,
                'avatar_url'   => $user->avatar_url,
                'is_following' => $isFollowing,
            ];
        });

        return response()->json($following);
    }

    // ── Helper ────────────────────────────────────────────────────────────────
    private function formatCount(int $count): string

    {
        if ($count >= 1_000_000) return round($count / 1_000_000, 1) . 'M';
        if ($count >= 1_000)     return round($count / 1_000, 1) . 'k';
        return (string) $count;
    }
}
