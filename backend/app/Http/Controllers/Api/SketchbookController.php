<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSketchbookRequest;
use App\Http\Requests\UpdateSketchbookRequest;
use App\Models\Sketchbook;
use App\Support\StorageUsage;
use App\Models\Like;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\PersonalAccessToken;

class SketchbookController extends Controller
{
    /**
     * ─────────────────────────────────────────────────────────────────────────
     * STORAGE DISK CONFIGURATION
     * ─────────────────────────────────────────────────────────────────────────
     * Currently set to 'public' (local storage at storage/app/public).
     *
     * To switch to Cloudflare R2 or AWS S3 later:
     *   1. Set FILESYSTEM_DISK=s3 in your .env
     *   2. Add R2/S3 credentials to .env
     *   3. Change STORAGE_DISK below to 's3'
     *   That's it — no other code changes needed.
     * ─────────────────────────────────────────────────────────────────────────
     */
    private string $disk = 'public';

    // ── LIST ─────────────────────────────────────────────────────────────────
    /**
     * GET /api/artist/sketchbooks
     */
    public function index(Request $request)
    {
        $query = Sketchbook::where('user_id', $request->user()->id)
            ->where('is_archived', false)
            ->withCount('pages');

        // Category filter (All Works shows everything, others filter by category)
        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        // Sort options
        match ($request->get('sort', 'recently_opened')) {
            'recently_opened' => $query->orderByRaw('COALESCE(last_opened_at, created_at) DESC'),
            'newest' => $query->orderBy('created_at', 'desc'),
            'oldest' => $query->orderBy('created_at', 'asc'),
            'title' => $query->orderBy('title', 'asc'),
            default => $query->orderByRaw('COALESCE(last_opened_at, created_at) DESC'),
        };

        $sketchbooks = $query->paginate($request->get('per_page', 12));

        $sketchbooks->getCollection()->transform(
            fn($s) => $this->formatSketchbook($s)
        );

        return response()->json($sketchbooks);
    }

    // ── LIBRARY ──────────────────────────────────────────────────────────────
    /**
     * GET /api/library
     * Returns sketchbooks LIKED by the user.
     */
    public function library(Request $request)
    {
        $userId = $request->user()->id;

        $query = Sketchbook::whereHas('likes', function ($q) use ($userId) {
            $q->where('user_id', $userId);
        })
            ->withCount('pages')
            ->with('user');

        // Search: title, artist, description, technique tags
        if ($request->filled('search')) {
            $this->applySketchbookSearch($query, $request->search);
        }

        // Technique tag filter
        if ($request->filled('tag') && $request->tag !== 'All') {
            $this->applyTechniqueFilter($query, $request->tag);
        }

        // Status category filter (in_progress | completed)
        if ($request->filled('category') && $request->category !== 'All Works') {
            $category = $request->category;
            if (in_array($category, ['personal', 'professional'], true)) {
                $category = 'in_progress';
            }
            $query->where('category', $category);
        }

        // Sort options
        match ($request->get('sort', 'recently_opened')) {
            'recently_opened' => $query->orderByRaw('COALESCE(last_opened_at, created_at) DESC'),
            'newest' => $query->orderBy('created_at', 'desc'),
            'oldest' => $query->orderBy('created_at', 'asc'),
            'title' => $query->orderBy('title', 'asc'),
            default => $query->orderByRaw('COALESCE(last_opened_at, created_at) DESC'),
        };

        $sketchbooks = $query->paginate($request->get('per_page', 12));

        $sketchbooks->getCollection()->transform(function ($s) {
            $formatted = $this->formatSketchbook($s);
            $formatted['artist'] = $s->user
                ? ($s->user->display_name ?? $s->user->username)
                : 'Unknown';
            $formatted['artist_username'] = $s->user?->username;
            return $formatted;
        });

        return response()->json($sketchbooks);
    }
    // ── LIBRARY RECOMMENDATIONS ──────────────────────────────────────────────
    /**
     * GET /api/library/recommendations
     * Returns sketchbooks recommended based on what the user has saved.
     */
    public function libraryRecommendations(Request $request)
    {
        $userId = $request->user()->id;

        // Get saved in lists + likes
        $likedIds = Like::where('user_id', $userId)->pluck('sketchbook_id')->toArray();
        $listedIds = \App\Models\LibraryListItem::whereHas('libraryList', function($q) use ($userId) {
            $q->where('user_id', $userId);
        })->pluck('sketchbook_id')->toArray();

        $allSavedIds = array_unique(array_merge($likedIds, $listedIds));

        // Get tags from those sketchbooks
        $savedSketchbooks = Sketchbook::whereIn('id', $allSavedIds)->get(['technique_tags', 'category']);

        $tags = [];
        $categories = [];

        foreach ($savedSketchbooks as $sb) {
            if ($sb->category) $categories[] = $sb->category;
            if ($sb->technique_tags && is_array($sb->technique_tags)) {
                $tags = array_merge($tags, $sb->technique_tags);
            }
        }

        $tags = array_unique($tags);
        $categories = array_unique($categories);

        $query = Sketchbook::whereNotIn('id', $allSavedIds)
            ->where('is_archived', false)
            ->where('visibility', 'public') // only recommend public
            ->withCount('pages')
            ->with('user:id,username,display_name');

        if (count($tags) > 0 || count($categories) > 0) {
            $query->where(function($q) use ($tags, $categories) {
                if (count($categories) > 0) {
                    $q->whereIn('category', $categories);
                }
                foreach ($tags as $tag) {
                    $q->orWhere('technique_tags', 'LIKE', '%' . $tag . '%');
                }
            });
        }

        $recommended = $query->orderBy('views_count', 'desc')
                             ->orderBy('likes_count', 'desc')
                             ->take(8)
                             ->get();

        $listedSet = array_flip(
            \App\Models\LibraryListItem::whereIn('sketchbook_id', $recommended->pluck('id'))
                ->whereHas('libraryList', fn ($q) => $q->where('user_id', $userId))
                ->pluck('sketchbook_id')
                ->toArray()
        );

        $recommended->transform(function ($s) use ($listedSet) {
            $formatted = $this->formatSketchbook($s);
            $formatted['user'] = [
                'username' => $s->user ? $s->user->username : 'Unknown',
                'display_name' => $s->user ? $s->user->display_name : null,
            ];
            $formatted['artist'] = $s->user ? ($s->user->display_name ?? $s->user->username) : 'Unknown';
            $formatted['artist_username'] = $s->user?->username;
            $formatted['is_saved'] = isset($listedSet[$s->id]);
            return $formatted;
        });

        return response()->json([
            'success' => true,
            'data' => $recommended
        ]);
    }
    // ── BY TECHNIQUE (DISCOVER) ──────────────────────────────────────────────
    /**
     * GET /api/sketchbooks/{id}/resolve
     * Lookup owner username for reader redirect (public, or own private when authenticated).
     */
    public function resolve(Request $request, $id)
    {
        $viewer = $this->optionalUser($request);

        $query = Sketchbook::where('id', $id)
            ->where('is_archived', false)
            ->with('user:id,username');

        if (!$viewer) {
            $query->where('visibility', 'public');
        } else {
            $query->where(function ($q) use ($viewer) {
                $q->where('visibility', 'public')
                    ->orWhere('user_id', $viewer->id);
            });
        }

        $sketchbook = $query->first();

        if (!$sketchbook?->user?->username) {
            return response()->json([
                'success' => false,
                'message' => 'Sketchbook not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'id' => $sketchbook->id,
            'username' => $sketchbook->user->username,
        ]);
    }

    /**
     * GET /api/sketchbooks/by-technique
     * Returns public sketchbooks matching a specific technique tag.
     */
    public function byTechnique(Request $request)
    {
        try {
            $technique = $request->query('technique');

            $query = Sketchbook::where('is_archived', false)
                ->where('visibility', 'public')
                ->withCount('pages')
                ->with('user:id,username,display_name,avatar_url');

            if ($request->filled('search')) {
                $this->applySketchbookSearch($query, $request->search);
            }

            if ($technique && $technique !== 'All') {
                $this->applyTechniqueFilter($query, $technique);
            }

            match ($request->get('sort', 'newest')) {
                'popular' => $query->orderBy('views_count', 'desc')->orderBy('likes_count', 'desc'),
                'newest' => $query->orderBy('created_at', 'desc'),
                default => $query->orderBy('created_at', 'desc'),
            };

            $sketchbooks = $query->paginate($request->get('per_page', 12));
            $user = $this->optionalUser($request);

            $likedSet = [];
            $listedSet = [];
            if ($user) {
                $likedSet = array_flip(
                    Like::where('user_id', $user->id)
                        ->whereIn('sketchbook_id', $sketchbooks->pluck('id'))
                        ->pluck('sketchbook_id')
                        ->toArray()
                );
                $listedSet = array_flip(
                    \App\Models\LibraryListItem::whereIn('sketchbook_id', $sketchbooks->pluck('id'))
                        ->whereHas('libraryList', fn ($q) => $q->where('user_id', $user->id))
                        ->pluck('sketchbook_id')
                        ->toArray()
                );
            }

            $sketchbooks->getCollection()->transform(function ($s) use ($likedSet, $listedSet) {
                $formatted = $this->formatSketchbook($s);
                $formatted['user'] = [
                    'username' => $s->user ? $s->user->username : 'Unknown',
                    'display_name' => $s->user?->display_name,
                ];
                $formatted['artist'] = $s->user?->display_name ?: $s->user?->username ?: 'Unknown';
                $formatted['artist_username'] = $s->user?->username;
                $formatted['artist_avatar'] = $s->user?->avatar_url;
                $formatted['cover_image'] = $s->cover_image_url;
                $formatted['is_saved'] = isset($likedSet[$s->id]) || isset($listedSet[$s->id]);
                $formatted['is_liked'] = isset($likedSet[$s->id]);
                return $formatted;
            });

            return response()->json([
                'success' => true,
                'data' => $sketchbooks->items(),
                'meta' => [
                    'current_page' => $sketchbooks->currentPage(),
                    'last_page' => $sketchbooks->lastPage(),
                    'total' => $sketchbooks->total(),
                ],
            ]);
        } catch (\Throwable $e) {
            \Log::error('Error in SketchbookController@byTechnique: ' . $e->getMessage());

            return response()->json([
                'success' => false,
                'message' => 'Failed to load sketchbooks.',
                'data' => [],
                'meta' => [
                    'current_page' => 1,
                    'last_page' => 1,
                    'total' => 0,
                ],
            ], 500);
        }
    }

    // ── STORE ────────────────────────────────────────────────────────────────
    /**
     * POST /api/artist/sketchbooks
     */
    public function store(StoreSketchbookRequest $request)
    {
        $user = $request->user();
        $coverImageUrl = null;

        if ($request->hasFile('cover_image')) {
            // Stores to: storage/app/public/sketchbooks/{user_id}/covers/
            // Accessible at: http://localhost:8000/storage/sketchbooks/{user_id}/covers/filename.jpg
            $path = $request->file('cover_image')->store(
                "sketchbooks/{$user->id}/covers",
                $this->disk
            );
            $coverImageUrl = Storage::url($path);
        }

        $sketchbook = Sketchbook::create([
            'user_id' => $user->id,
            'title' => $request->title,
            'description' => $request->description,
            'category' => $request->category,
            'cover_image_url' => $coverImageUrl,
            'cover_color' => $request->cover_color ?? '#3B82F6',
            'paper_brand' => $request->paper_brand,
            'paper_format' => $request->paper_format,
            'paper_type' => $request->paper_type,
            'technique_tags' => $request->technique_tags,
            'visibility' => $request->visibility ?? 'private',
            'is_for_sale' => $request->boolean('is_for_sale', false),
            'price' => $request->price,
            'license_type' => $request->license_type ?? 'personal',
            'allow_comments' => $request->boolean('allow_comments', true),
            'review_status'  => 'approved',
        ]);

        return response()->json([
            'message' => 'Sketchbook created successfully.',
            'sketchbook' => $this->formatSketchbook($sketchbook->loadCount('pages')),
        ], 201);
    }

    // ── SHOW ─────────────────────────────────────────────────────────────────
    /**
     * GET /api/artist/sketchbooks/{id}
     * Also updates last_opened_at for "Sort by Recently Opened".
     */
    public function show(Request $request, int $id)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)
            ->withCount('pages')
            ->findOrFail($id);

        // Track when user last opened this sketchbook
        $sketchbook->update(['last_opened_at' => now()]);

        return response()->json([
            'sketchbook' => $this->formatSketchbook($sketchbook),
            'pages' => $sketchbook->pages()
                ->where('is_visible', true)
                ->orderBy('order_index')
                ->get()
                ->map(fn($page) => [
                    'id' => $page->id,
                    'order_index' => $page->order_index,
                    'is_starred' => $page->is_starred,
                    'thumbnail' => $page->image_url_thumbnail,
                    'display' => $page->display_image,
                    'ai_status' => $page->ai_status,
                ]),
        ]);
    }

    // ── UPDATE ───────────────────────────────────────────────────────────────
    /**
     * PUT /api/artist/sketchbooks/{id}
     */
    public function update(UpdateSketchbookRequest $request, int $id)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->only([
            'title',
            'description',
            'category',
            'cover_color',
            'paper_brand',
            'paper_format',
            'paper_type',
            'technique_tags',
            'visibility',
            'is_for_sale',
            'price',
            'license_type',
            'allow_comments',
        ]);

        // Replace cover image if a new one is uploaded
        if ($request->hasFile('cover_image')) {
            // Delete old cover from local storage
            if ($sketchbook->cover_image_url) {
                $oldPath = str_replace(Storage::url(''), '', $sketchbook->cover_image_url);
                Storage::disk($this->disk)->delete($oldPath);
            }

            $path = $request->file('cover_image')->store(
                "sketchbooks/{$request->user()->id}/covers",
                $this->disk
            );
            $data['cover_image_url'] = Storage::url($path);
        }

        // Allow direct URL override from an existing page thumbnail
        if ($request->filled('cover_image_url_override')) {
            $data['cover_image_url'] = $request->cover_image_url_override;
        }

        $sketchbook->update($data);

        return response()->json([
            'message' => 'Sketchbook updated.',
            'sketchbook' => $this->formatSketchbook($sketchbook->loadCount('pages')),
        ]);
    }

    // ── DESTROY ──────────────────────────────────────────────────────────────
    /**
     * DELETE /api/artist/sketchbooks/{id}
     * Deletes sketchbook + all local files (cover + all page images).
     */
    public function destroy(Request $request, int $id)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)
            ->with('pages')
            ->findOrFail($id);

        $user = $request->user();
        $storageMb = 0;
        foreach ($sketchbook->pages as $page) {
            $storageMb += StorageUsage::pageFilesMb($page, $this->disk);
        }
        if ($sketchbook->cover_image_url) {
            $storageMb += StorageUsage::sizeMbFromPublicUrl($sketchbook->cover_image_url, $this->disk);
        }

        // Delete all page image files from local storage
        foreach ($sketchbook->pages as $page) {
            foreach (['image_url_original', 'image_url_processed', 'image_url_thumbnail'] as $field) {
                if ($page->$field) {
                    $filePath = str_replace(
                        Storage::url(''),
                        '',
                        $page->$field
                    );
                    Storage::disk($this->disk)->delete($filePath);
                }
            }
        }

        // Delete cover image file from local storage
        if ($sketchbook->cover_image_url) {
            /** @var \Illuminate\Filesystem\FilesystemAdapter $disk */
            $disk = Storage::disk($this->disk);
            $filePath = str_replace(
                $disk->url(''),
                '',
                $sketchbook->cover_image_url
            );
            $disk->delete($filePath);
        }

        $sketchbook->delete(); // Cascades to pages via FK ON DELETE CASCADE
        StorageUsage::subtract($user, $storageMb);

        return response()->json(['message' => 'Sketchbook deleted.']);
    }

    // ── ARCHIVED LIST ────────────────────────────────────────────────────────
    /**
     * GET /api/artist/sketchbooks/archived
     * Returns archived sketchbooks for the "View Archive" button.
     */
    public function archived(Request $request)
    {
        $sketchbooks = Sketchbook::where('user_id', $request->user()->id)
            ->where('is_archived', true)
            ->withCount('pages')
            ->orderBy('updated_at', 'desc')
            ->paginate($request->get('per_page', 12));

        $sketchbooks->getCollection()->transform(
            fn($s) => $this->formatSketchbook($s)
        );

        return response()->json($sketchbooks);
    }

    // ── TOGGLE ARCHIVE ───────────────────────────────────────────────────────
    /**
     * PATCH /api/artist/sketchbooks/{id}/archive
     * Moves a sketchbook to/from the archive.
     */
    public function toggleArchive(Request $request, int $id)
    {
        $sketchbook = Sketchbook::where('user_id', $request->user()->id)->findOrFail($id);
        $sketchbook->update(['is_archived' => !$sketchbook->is_archived]);

        $action = $sketchbook->is_archived ? 'archived' : 'unarchived';

        return response()->json(['message' => "Sketchbook {$action}."]);
    }

    // ── TOGGLE LIKE ──────────────────────────────────────────────────────────
    /**
     * POST /api/sketchbooks/{id}/like
     * Toggles a library 'save' (like).
     */
    public function toggleLike(Request $request, int $id)
    {
        $userId = $request->user()->id;
        $exists = Like::where('user_id', $userId)->where('sketchbook_id', $id)->exists();

        if ($exists) {
            Like::where('user_id', $userId)->where('sketchbook_id', $id)->delete();
            return response()->json(['message' => 'Removed from library.', 'liked' => false]);
        }

        Like::create([
            'user_id' => $userId,
            'sketchbook_id' => $id
        ]);
        return response()->json(['message' => 'Saved to library.', 'liked' => true]);
    }

    // ── FORMAT HELPER ────────────────────────────────────────────────────────
    /**
     * Shapes a sketchbook into the exact format the frontend card needs.
     */
    private function formatSketchbook(Sketchbook $sketchbook): array
    {
        return [
            'id' => $sketchbook->id,
            'title' => $sketchbook->title,
            'description' => $sketchbook->description,
            'category' => $sketchbook->category,
            'cover' => [
                'image' => $sketchbook->cover_image_url,   // null = use color instead
                'color' => $sketchbook->cover_color ?? '#3B82F6',
            ],
            'page_count' => $sketchbook->pages_count ?? 0,
            'visibility' => $sketchbook->visibility,
            'is_for_sale' => (bool) $sketchbook->is_for_sale,
            'price' => $sketchbook->price,
            'price_personal' => $sketchbook->price_personal,
            'price_commercial' => $sketchbook->price_commercial,
            'marketplace_description' => $sketchbook->marketplace_description,
            'total_sales' => $sketchbook->total_sales ?? 0,
            'is_marketplace_boosted' => (bool) $sketchbook->is_marketplace_boosted,
            'is_archived' => (bool) $sketchbook->is_archived,
            'allow_comments' => $sketchbook->allow_comments !== false, // default true
            'technique_tags' => $this->normalizeTechniqueTags($sketchbook->technique_tags),
            'paper_format' => $sketchbook->paper_format,
            'last_opened_at' => $sketchbook->last_opened_at?->diffForHumans(),
            'updated_at' => $sketchbook->updated_at?->diffForHumans(),
            'created_at' => $sketchbook->created_at?->toDateString(),
        ];
    }

    /**
     * Resolve an authenticated user when a bearer token is present (public routes).
     */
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

    /**
     * Search sketchbooks by title, artist, description, and technique tags.
     */
    private function applySketchbookSearch($query, string $term): void
    {
        $term = trim($term);
        if ($term === '') {
            return;
        }

        $searchTerm = '%' . $term . '%';
        $needle = strtolower($term);

        $query->where(function ($q) use ($searchTerm, $needle) {
            $q->where('title', 'like', $searchTerm)
                ->orWhere('description', 'like', $searchTerm)
                ->orWhereRaw('LOWER(CAST(COALESCE(technique_tags, "[]") AS CHAR)) LIKE ?', ['%' . $needle . '%'])
                ->orWhereHas('user', function ($sub) use ($searchTerm) {
                    $sub->where('display_name', 'like', $searchTerm)
                        ->orWhere('username', 'like', $searchTerm);
                });
        });
    }

    /**
     * Case-insensitive technique filter (tags, description, artist mediums/styles).
     */
    private function applyTechniqueFilter($query, string $technique): void
    {
        $needle = strtolower(trim($technique));
        if ($needle === '' || $needle === 'all') {
            return;
        }

        $variants = array_values(array_unique(array_filter([
            $technique,
            ucfirst($needle),
            $needle,
            strtoupper($needle),
        ])));

        $like = '%' . $needle . '%';
        $jsonLike = '%"' . $needle . '"%';

        $query->where(function ($q) use ($variants, $like, $jsonLike) {
            $q->where(function ($tagQ) use ($variants, $jsonLike) {
                foreach ($variants as $variant) {
                    $tagQ->orWhereJsonContains('technique_tags', $variant);
                }
                // Fallback for legacy double-encoded JSON strings in DB
                $tagQ->orWhereRaw('LOWER(CAST(technique_tags AS CHAR)) LIKE ?', [$jsonLike]);
            })
            ->orWhereRaw('LOWER(COALESCE(description, "")) LIKE ?', [$like])
            ->orWhereHas('user', function ($sub) use ($like) {
                $sub->whereRaw('LOWER(CAST(COALESCE(mediums, "[]") AS CHAR)) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(art_style, "")) LIKE ?', [$like]);
            });
        });
    }

    /**
     * @param  mixed  $tags
     * @return string[]
     */
    private function normalizeTechniqueTags($tags): array
    {
        if (is_array($tags)) {
            return array_values(array_filter(array_map('trim', $tags)));
        }

        if (is_string($tags) && trim($tags) !== '') {
            $decoded = json_decode($tags, true);
            if (is_array($decoded)) {
                return array_values(array_filter(array_map('trim', $decoded)));
            }

            return [trim($tags)];
        }

        return [];
    }
}
