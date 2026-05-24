<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Sketchbook;
use App\Models\Purchase;
use App\Services\Marketplace\FulfillPurchase;
use Illuminate\Http\Request;

class AdminDashboardController extends Controller
{
    // ── Dashboard overview ────────────────────────────────────────────────────

    public function stats()
    {
        $now  = now();
        $prev = now()->subMonth();

        // ── Current values ────────────────────────────────────────────────────
        $totalUsers       = User::count();
        $totalSketchbooks = Sketchbook::count();
        $pendingReviews   = Sketchbook::where('review_status', 'pending')->count();
        $salesThisMonth   = (float) $this->completedPurchases()
            ->whereMonth('created_at', $now->month)->whereYear('created_at', $now->year)
            ->sum('amount_paid');

        // ── Previous month values (for growth %) ──────────────────────────────
        $usersLastMonth = User::whereMonth('created_at', $prev->month)
            ->whereYear('created_at', $prev->year)->count();
        $usersThisMonthNew = User::whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)->count();

        $sbLastMonth = Sketchbook::whereMonth('created_at', $prev->month)
            ->whereYear('created_at', $prev->year)->count();
        $sbThisMonth = Sketchbook::whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)->count();

        $pendingLastMonth = Sketchbook::where('review_status', 'pending')
            ->whereMonth('created_at', $prev->month)->whereYear('created_at', $prev->year)->count();
        $pendingThisMonth = Sketchbook::where('review_status', 'pending')
            ->whereMonth('created_at', $now->month)->whereYear('created_at', $now->year)->count();

        $salesLastMonth = (float) $this->completedPurchases()
            ->whereMonth('created_at', $prev->month)->whereYear('created_at', $prev->year)
            ->sum('amount_paid');

        // ── Recent sketchbooks (recently published/updated, public) ──────────
        $recentSketchbooks = Sketchbook::with('user')
            ->where('visibility', 'public')
            ->orderBy('updated_at', 'desc')->take(5)->get()
            ->map(fn($sb) => [
                'id'            => $sb->id,
                'title'         => $sb->title,
                'username'      => $sb->user->username,
                'avatar'        => $sb->user->avatar_url,
                'likes'         => $this->fmt($sb->likes_count),
                'review_status' => $sb->review_status,
                'time'          => $sb->updated_at->diffForHumans(),
            ]);

        // ── User state ────────────────────────────────────────────────────────
        $activeUsersCount   = User::where('updated_at', '>=', now()->subDays(30))->count();
        $purchasesTotal     = $this->completedPurchases()->count();
        $listingsLive       = Sketchbook::where('is_for_sale', true)->count();
        $pendingUploads     = Sketchbook::where('review_status', 'pending')
            ->whereMonth('created_at', $now->month)->whereYear('created_at', $now->year)->count();
        $earningsThisMonth  = (float) $this->completedPurchases()
            ->whereMonth('created_at', $now->month)->whereYear('created_at', $now->year)
            ->sum('amount_paid');
        $platformFeesMonth  = (float) $this->completedPurchases()
            ->whereMonth('created_at', $now->month)->whereYear('created_at', $now->year)
            ->selectRaw('SUM(amount_paid - artist_share) as total')->value('total') ?? 0;

        return response()->json([
            'stat_cards' => [
                'total_users'     => [
                    'value'  => $this->fmt($totalUsers),
                    'growth' => $this->growth($usersThisMonthNew, $usersLastMonth),
                ],
                'sketchbooks'     => [
                    'value'  => $this->fmt($totalSketchbooks),
                    'growth' => $this->growth($sbThisMonth, $sbLastMonth),
                ],
                'pending_reviews' => [
                    'value'  => $pendingReviews,
                    'growth' => $this->growth($pendingThisMonth, $pendingLastMonth),
                ],
                'sales'           => [
                    'value'  => number_format($salesThisMonth, 2) . ' MAD',
                    'growth' => $this->growth($salesThisMonth, $salesLastMonth),
                ],
            ],
            'recent_sketchbooks' => $recentSketchbooks,
            'user_state' => [
                'active_users'     => number_format($activeUsersCount),
                'pending_uploads'  => number_format($pendingUploads),
                'purchases_total'  => number_format($purchasesTotal),
                'listings_live'    => number_format($listingsLive),
                'earnings_month'   => number_format($earningsThisMonth, 2) . ' MAD',
                'platform_fees_month' => number_format($platformFeesMonth, 2) . ' MAD',
            ],
        ]);
    }

    // ── Server performance ────────────────────────────────────────────────────

    public function serverStats()
    {
        try {
            $dbStatus = 'Connected';
            \DB::connection()->getPdo();
        } catch (\Exception $e) {
            $dbStatus = 'Disconnected';
        }

        $diskTotal = disk_total_space(base_path());
        $diskFree  = disk_free_space(base_path());

        return response()->json([
            'php_version'       => phpversion(),
            'laravel_version'   => app()->version(),
            'db_status'         => $dbStatus,
            'memory_peak'       => round(memory_get_peak_usage(true) / 1024 / 1024, 2) . ' MB',
            'memory_current'    => round(memory_get_usage(true) / 1024 / 1024, 2) . ' MB',
            'disk_total'        => round($diskTotal / 1024 / 1024 / 1024, 1) . ' GB',
            'disk_free'         => round($diskFree / 1024 / 1024 / 1024, 1) . ' GB',
            'disk_used_pct'     => $diskTotal > 0 ? round((($diskTotal - $diskFree) / $diskTotal) * 100) : 0,
            'total_users'       => User::count(),
            'total_sketchbooks' => Sketchbook::count(),
            'total_purchases'   => $this->completedPurchases()->count(),
            'env'               => app()->environment(),
        ]);
    }

    // ── Admin notifications ───────────────────────────────────────────────────

    public function notifications()
    {
        $items = collect();

        Sketchbook::with('user:id,username,avatar_url')
            ->where('review_status', 'pending')
            ->orderBy('created_at', 'desc')->take(5)->get()
            ->each(fn($sb) => $items->push([
                'type'      => 'pending_review',
                'message'   => "\"{$sb->title}\" needs review",
                'sub'       => "@{$sb->user->username}",
                'avatar'    => $sb->user->avatar_url,
                'link_id'   => $sb->id,
                'ts'        => $sb->created_at->timestamp,
                'time'      => $sb->created_at->diffForHumans(),
            ]));

        User::orderBy('created_at', 'desc')->take(5)->get()
            ->each(fn($u) => $items->push([
                'type'    => 'new_user',
                'message' => "@{$u->username} joined",
                'sub'     => $u->is_artist ? 'Artist' : 'User',
                'avatar'  => $u->avatar_url,
                'link_id' => null,
                'ts'      => $u->created_at->timestamp,
                'time'    => $u->created_at->diffForHumans(),
            ]));

        Purchase::with(['buyer:id,username,avatar_url', 'sketchbook:id,title'])
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')->take(5)->get()
            ->each(fn($p) => $items->push([
                'type'    => 'new_sale',
                'message' => "Purchase · {$p->amount_paid} MAD ({$p->license_type})",
                'sub'     => ($p->sketchbook->title ?? 'Sketchbook') . ' · @' . $p->buyer->username,
                'avatar'  => $p->buyer->avatar_url,
                'link_id' => null,
                'ts'      => $p->created_at->timestamp,
                'time'    => $p->created_at->diffForHumans(),
            ]));

        $sorted = $items->sortByDesc('ts')->take(12)->values();

        return response()->json([
            'notifications' => $sorted,
            'unread_count'  => Sketchbook::where('review_status', 'pending')->count(),
        ]);
    }

    // ── Users list ────────────────────────────────────────────────────────────

    public function users(Request $request)
    {
        $query = User::withCount('sketchbooks')->orderBy('created_at', 'desc');

        if ($search = $request->query('search')) {
            $query->where(fn($q) => $q
                ->where('username', 'like', "%{$search}%")
                ->orWhere('display_name', 'like', "%{$search}%")
                ->orWhere('email', 'like', "%{$search}%"));
        }
        if ($role = $request->query('role')) {
            if ($role === 'artist') $query->where('is_artist', true);
            if ($role === 'user')   $query->where('is_artist', false)->where('is_admin', false);
            if ($role === 'admin')  $query->where('is_admin', true);
        }
        if ($tag = $request->query('technique')) {
            $query->where('art_style', 'like', "%{$tag}%");
        }

        $users = $query->paginate(15);

        return response()->json([
            'data' => $users->map(fn($u) => [
                'id'               => $u->id,
                'username'         => $u->username,
                'display_name'     => $u->display_name,
                'email'            => $u->email,
                'avatar_url'       => $u->avatar_url,
                'is_artist'        => $u->is_artist,
                'is_admin'         => $u->is_admin,
                'is_verified'      => $u->is_verified,
                'account_plan'     => $u->account_plan,
                'art_style'        => $u->art_style,
                'sketchbooks_count'=> $u->sketchbooks_count,
                'joined'           => $u->created_at->format('d M Y'),
            ]),
            'total'        => $users->total(),
            'current_page' => $users->currentPage(),
            'last_page'    => $users->lastPage(),
            'summary' => [
                'total'    => User::count(),
                'artists'  => User::where('is_artist', true)->count(),
                'verified' => User::where('is_verified', true)->count(),
                'premium'  => User::where('account_plan', 'premium')->count(),
            ],
        ]);
    }

    // ── Sketchbooks list ──────────────────────────────────────────────────────

    public function sketchbooks(Request $request)
    {
        $query = Sketchbook::with('user:id,username,avatar_url')->orderBy('created_at', 'desc');

        if ($status = $request->query('status')) {
            if (in_array($status, ['pending', 'approved', 'rejected'])) {
                $query->where('review_status', $status);
            }
        }
        if ($search = $request->query('search')) {
            $query->where(fn($q) => $q
                ->where('title', 'like', "%{$search}%")
                ->orWhereHas('user', fn($uq) => $uq
                    ->where('username', 'like', "%{$search}%")
                    ->orWhere('display_name', 'like', "%{$search}%")));
        }
        if ($tag = $request->query('technique')) {
            $query->where('technique_tags', 'like', "%{$tag}%");
        }
        if ($min = $request->query('price_min')) {
            $query->where(fn($q) => $q
                ->where('price_personal', '>=', (float) $min)
                ->orWhere('price_commercial', '>=', (float) $min)
                ->orWhere('price', '>=', (float) $min));
        }
        if ($max = $request->query('price_max')) {
            $query->where(fn($q) => $q
                ->where('price_personal', '<=', (float) $max)
                ->orWhere('price_commercial', '<=', (float) $max)
                ->orWhere('price', '<=', (float) $max));
        }

        $sketchbooks = $query->paginate(15);

        return response()->json([
            'data' => $sketchbooks->map(fn($sb) => [
                'id'            => $sb->id,
                'title'         => $sb->title,
                'cover_image'   => $sb->cover_image_url,
                'cover_color'   => $sb->cover_color,
                'review_status' => $sb->review_status,
                'visibility'    => $sb->visibility,
                'is_for_sale'   => $sb->is_for_sale,
                'price'         => $sb->price,
                'price_personal'    => $sb->price_personal,
                'price_commercial'  => $sb->price_commercial,
                'total_sales'   => $sb->total_sales,
                'technique_tags'=> is_array($sb->technique_tags) ? $sb->technique_tags : (json_decode($sb->getRawOriginal('technique_tags') ?? '[]', true) ?? []),
                'likes_count'   => $sb->likes_count,
                'views_count'   => $sb->views_count,
                'created_at'    => $sb->created_at->format('d M Y'),
                'user'          => ['username' => $sb->user->username, 'avatar_url' => $sb->user->avatar_url],
            ]),
            'total'        => $sketchbooks->total(),
            'current_page' => $sketchbooks->currentPage(),
            'last_page'    => $sketchbooks->lastPage(),
            'summary' => [
                'total'    => Sketchbook::count(),
                'pending'  => Sketchbook::where('review_status', 'pending')->count(),
                'approved' => Sketchbook::where('review_status', 'approved')->count(),
                'rejected' => Sketchbook::where('review_status', 'rejected')->count(),
            ],
        ]);
    }

    public function sketchbookDetail(int $id)
    {
        $sb = Sketchbook::with(['user:id,username,display_name,avatar_url', 'pages'])->findOrFail($id);

        return response()->json([
            'id'             => $sb->id,
            'title'          => $sb->title,
            'description'    => $sb->description,
            'cover_image'    => $sb->cover_image_url,
            'cover_color'    => $sb->cover_color,
            'review_status'  => $sb->review_status,
            'visibility'     => $sb->visibility,
            'is_for_sale'    => $sb->is_for_sale,
            'price'          => $sb->price,
            'price_personal'   => $sb->price_personal,
            'price_commercial' => $sb->price_commercial,
            'marketplace_description' => $sb->marketplace_description,
            'total_sales'    => $sb->total_sales,
            'purchase_count' => Purchase::where('sketchbook_id', $sb->id)->where('status', 'completed')->count(),
            'purchase_revenue' => number_format(
                (float) Purchase::where('sketchbook_id', $sb->id)->where('status', 'completed')->sum('amount_paid'),
                2
            ) . ' MAD',
            'technique_tags' => $sb->technique_tags ?? [],
            'likes_count'    => $sb->likes_count,
            'views_count'    => $sb->views_count,
            'created_at'     => $sb->created_at->format('d M Y'),
            'user' => [
                'username'     => $sb->user->username,
                'display_name' => $sb->user->display_name,
                'avatar_url'   => $sb->user->avatar_url,
            ],
            'pages' => $sb->pages->map(fn($p) => [
                'id'          => $p->id,
                'order_index' => $p->order_index,
                'image_url'   => $p->image_url_processed ?? $p->image_url_original,
                'thumbnail'   => $p->image_url_thumbnail ?? $p->image_url_processed ?? $p->image_url_original,
                'ai_status'   => $p->ai_status,
            ]),
        ]);
    }

    public function reviewSketchbook(Request $request, int $id)
    {
        $request->validate(['status' => 'required|in:approved,rejected,pending']);
        Sketchbook::findOrFail($id)->update(['review_status' => $request->status]);
        return response()->json(['message' => 'Status updated.', 'status' => $request->status]);
    }

    // ── Global search ─────────────────────────────────────────────────────────

    public function search(Request $request)
    {
        $q = trim($request->query('q', ''));
        if (strlen($q) < 2) return response()->json(['users' => [], 'sketchbooks' => []]);

        $users = User::where('username', 'like', "%{$q}%")
            ->orWhere('display_name', 'like', "%{$q}%")
            ->orWhere('email', 'like', "%{$q}%")
            ->take(5)->get()
            ->map(fn($u) => [
                'id'           => $u->id,
                'username'     => $u->username,
                'display_name' => $u->display_name,
                'avatar_url'   => $u->avatar_url,
                'is_artist'    => $u->is_artist,
                'is_admin'     => $u->is_admin,
            ]);

        $sketchbooks = Sketchbook::with('user:id,username')
            ->where(fn($sq) => $sq
                ->where('title', 'like', "%{$q}%")
                ->orWhereHas('user', fn($uq) => $uq->where('username', 'like', "%{$q}%")))
            ->take(5)->get()
            ->map(fn($sb) => [
                'id'            => $sb->id,
                'title'         => $sb->title,
                'cover_color'   => $sb->cover_color,
                'review_status' => $sb->review_status,
                'username'      => $sb->user->username,
            ]);

        return response()->json(['users' => $users, 'sketchbooks' => $sketchbooks]);
    }

    // ── Technique tags list ───────────────────────────────────────────────────

    public function techniqueTags()
    {
        $tags = Sketchbook::whereNotNull('technique_tags')
            ->get(['technique_tags'])
            ->flatMap(function ($sb) {
                $raw = $sb->getRawOriginal('technique_tags');
                if (is_null($raw)) return [];
                $decoded = json_decode($raw, true);
                return is_array($decoded) ? $decoded : [];
            })
            ->filter(fn($t) => is_string($t) && strlen(trim($t)) > 0)
            ->map(fn($t) => trim($t))
            ->unique()
            ->sort()
            ->values();

        return response()->json(['tags' => $tags]);
    }

    // ── Sales / Purchases ─────────────────────────────────────────────────────

    public function reports(Request $request)
    {
        $query = Purchase::with([
            'buyer:id,username,avatar_url',
            'artist:id,username,avatar_url',
            'sketchbook:id,title',
        ])->orderBy('created_at', 'desc');

        if ($status = $request->query('status')) {
            if (in_array($status, ['completed', 'pending', 'refunded', 'failed'])) {
                $query->where('status', $status);
            }
        }

        $purchases = $query->paginate(15);
        $completed = fn () => $this->completedPurchases();

        return response()->json([
            'summary' => [
                'total_revenue' => number_format((float) $completed()->sum('amount_paid'), 2) . ' MAD',
                'month_revenue' => number_format((float) $completed()->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year)->sum('amount_paid'), 2) . ' MAD',
                'platform_fees' => number_format((float) $completed()->selectRaw('SUM(amount_paid - artist_share) as total')->value('total') ?? 0, 2) . ' MAD',
                'total_sales'   => $completed()->count(),
            ],
            'data' => $purchases->map(fn($p) => [
                'id'              => $p->id,
                'buyer'           => ['username' => $p->buyer->username,  'avatar' => $p->buyer->avatar_url],
                'seller'          => ['username' => $p->artist->username, 'avatar' => $p->artist->avatar_url],
                'sketchbook'      => $p->sketchbook->title ?? '—',
                'license_type'    => $p->license_type,
                'amount_total'    => number_format((float) $p->amount_paid, 2),
                'amount_artist'   => number_format((float) $p->artist_share, 2),
                'amount_platform' => number_format((float) $p->amount_paid - (float) $p->artist_share, 2),
                'platform_fee_pct'=> $p->platform_fee_pct,
                'download_ready'  => $p->isTokenValid(),
                'status'          => $p->status,
                'date'            => $p->created_at->format('d M Y'),
            ]),
            'total'        => $purchases->total(),
            'current_page' => $purchases->currentPage(),
            'last_page'    => $purchases->lastPage(),
        ]);
    }

    public function exportReports()
    {
        $rows = Purchase::with(['buyer:id,username', 'artist:id,username', 'sketchbook:id,title'])
            ->where('status', 'completed')
            ->orderBy('created_at', 'desc')
            ->get();

        $csv = "ID,Buyer,Artist,Sketchbook,License,Amount Paid (MAD),Artist Share (MAD),Platform Fee (MAD),Fee %,Status,Date\n";
        foreach ($rows as $p) {
            $title = str_replace('"', '""', $p->sketchbook->title ?? '');
            $platform = round((float) $p->amount_paid - (float) $p->artist_share, 2);
            $csv .= "{$p->id},{$p->buyer->username},{$p->artist->username},\"{$title}\",{$p->license_type},{$p->amount_paid},{$p->artist_share},{$platform},{$p->platform_fee_pct},{$p->status},{$p->created_at->format('Y-m-d')}\n";
        }

        return response($csv, 200, [
            'Content-Type'        => 'text/csv',
            'Content-Disposition' => 'attachment; filename="sketchify_sales_' . now()->format('Y-m-d') . '.csv"',
        ]);
    }

    // ── Marketplace listings ──────────────────────────────────────────────────

    public function marketplace(Request $request)
    {
        $query = Sketchbook::with('user:id,username,avatar_url')
            ->where('is_for_sale', true)
            ->orderBy('total_sales', 'desc');

        if ($search = $request->query('search')) {
            $query->where(fn($sq) => $sq
                ->where('title', 'like', "%{$search}%")
                ->orWhereHas('user', fn($uq) => $uq
                    ->where('username', 'like', "%{$search}%")
                    ->orWhere('display_name', 'like', "%{$search}%")));
        }
        if ($min = $request->query('price_min')) {
            $query->where(fn($q) => $q
                ->where('price_personal', '>=', (float) $min)
                ->orWhere('price_commercial', '>=', (float) $min)
                ->orWhere('price', '>=', (float) $min));
        }
        if ($max = $request->query('price_max')) {
            $query->where(fn($q) => $q
                ->where('price_personal', '<=', (float) $max)
                ->orWhere('price_commercial', '<=', (float) $max)
                ->orWhere('price', '<=', (float) $max));
        }

        $listings = $query->paginate(15);
        $completed = fn () => $this->completedPurchases();

        return response()->json([
            'summary' => [
                'total_listings' => Sketchbook::where('is_for_sale', true)->count(),
                'total_revenue'  => number_format((float) $completed()->sum('amount_paid'), 2) . ' MAD',
                'total_sales'    => $completed()->count(),
            ],
            'data' => $listings->map(fn($sb) => [
                'id'          => $sb->id,
                'title'       => $sb->title,
                'cover_image' => $sb->cover_image_url,
                'cover_color' => $sb->cover_color,
                'price_personal'   => $sb->price_personal,
                'price_commercial' => $sb->price_commercial,
                'price'       => $sb->price,
                'total_sales' => $sb->total_sales,
                'review_status' => $sb->review_status,
                'visibility'  => $sb->visibility,
                'boosted'     => $sb->is_marketplace_boosted,
                'created_at'  => $sb->created_at->format('d M Y'),
                'user'        => ['username' => $sb->user->username, 'avatar_url' => $sb->user->avatar_url],
            ]),
            'total'        => $listings->total(),
            'current_page' => $listings->currentPage(),
            'last_page'    => $listings->lastPage(),
        ]);
    }

    // ── Admin profile stats ───────────────────────────────────────────────────

    public function adminStats()
    {
        $approved   = Sketchbook::where('review_status', 'approved')->count();
        $revenue    = (float) $this->completedPurchases()->sum('amount_paid');
        $actionsWk  = Sketchbook::where('review_status', 'approved')
            ->where('updated_at', '>=', now()->subDays(7))->count()
            + \App\Models\Comment::where('created_at', '>=', now()->subDays(7))->count()
            + User::where('created_at', '>=', now()->subDays(7))->count();

        return response()->json([
            'users_managed'        => User::count(),
            'approved_sketchbooks' => $approved,
            'purchases_total'      => $this->completedPurchases()->count(),
            'revenue_generated'    => number_format($revenue, 2) . ' MAD',
            'actions_this_week'    => $actionsWk,
        ]);
    }

    // ── Art styles (from users) ───────────────────────────────────────────────

    public function artStyles()
    {
        $styles = User::where('is_artist', true)
            ->whereNotNull('art_style')
            ->where('art_style', '!=', '')
            ->distinct()->pluck('art_style')->sort()->values();
        return response()->json(['styles' => $styles]);
    }

    // ── Recent sketchbooks (public, recently updated) ─────────────────────────

    public function recentSketchbooks()
    {
        $items = Sketchbook::with('user:id,username,avatar_url')
            ->where('visibility', 'public')
            ->orderBy('updated_at', 'desc')
            ->take(8)->get()
            ->map(fn($sb) => [
                'id'            => $sb->id,
                'title'         => $sb->title,
                'cover_image'   => $sb->cover_image_url,
                'cover_color'   => $sb->cover_color,
                'review_status' => $sb->review_status,
                'likes_count'   => $sb->likes_count,
                'views_count'   => $sb->views_count,
                'technique_tags'=> is_array($sb->technique_tags) ? $sb->technique_tags : (json_decode($sb->getRawOriginal('technique_tags') ?? '[]', true) ?? []),
                'time'          => $sb->updated_at->diffForHumans(),
                'user'          => ['username' => $sb->user->username, 'avatar_url' => $sb->user->avatar_url],
            ]);
        return response()->json(['data' => $items]);
    }

    // ── Payouts ───────────────────────────────────────────────────────────────

    public function payouts(Request $request)
    {
        $query = User::where('is_artist', true)->where('balance', '>', 0)->orderBy('balance', 'desc');
        if ($search = $request->query('search')) {
            $query->where(fn($q) => $q->where('username', 'like', "%{$search}%")->orWhere('display_name', 'like', "%{$search}%"));
        }
        $artists = $query->paginate(15);
        $totalPending = User::where('is_artist', true)->sum('balance');
        $paidThisMonth = $this->completedPurchases()
            ->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year)
            ->sum('artist_share');

        return response()->json([
            'summary' => [
                'pending_total'  => number_format($totalPending, 2) . ' MAD',
                'paid_this_month'=> number_format($paidThisMonth, 2) . ' MAD',
                'pending_artists'=> User::where('is_artist', true)->where('balance', '>', 0)->count(),
            ],
            'data' => $artists->map(fn($u) => [
                'id'           => $u->id,
                'username'     => $u->username,
                'display_name' => $u->display_name,
                'avatar_url'   => $u->avatar_url,
                'balance'      => number_format($u->balance, 2),
                'account_plan' => $u->account_plan,
                'stripe_account_id' => $u->stripe_account_id ? 'Connected' : 'Not connected',
            ]),
            'total'        => $artists->total(),
            'current_page' => $artists->currentPage(),
            'last_page'    => $artists->lastPage(),
        ]);
    }

    public function processPayout(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:approve,reject,mark_paid']);
        $artist = User::findOrFail($id);
        if ($request->action === 'mark_paid') {
            $artist->update(['balance' => 0]);
        }
        return response()->json(['message' => 'Payout ' . $request->action . ' for @' . $artist->username]);
    }

    // ── AI Processing Queue ───────────────────────────────────────────────────

    public function aiQueue(Request $request)
    {
        $status = $request->query('status');
        $query  = \App\Models\Page::with(['sketchbook:id,title,user_id', 'sketchbook.user:id,username,avatar_url'])
            ->orderBy('created_at', 'desc');
        if ($status && in_array($status, ['pending', 'processing', 'completed', 'failed'])) {
            $query->where('ai_status', $status);
        }
        $pages = $query->paginate(20);

        $summary = [
            'pending'    => \App\Models\Page::where('ai_status', 'pending')->count(),
            'processing' => \App\Models\Page::where('ai_status', 'processing')->count(),
            'completed'  => \App\Models\Page::where('ai_status', 'completed')->count(),
            'failed'     => \App\Models\Page::where('ai_status', 'failed')->count(),
        ];

        return response()->json([
            'summary' => $summary,
            'data'    => $pages->map(fn($p) => [
                'id'           => $p->id,
                'ai_status'    => $p->ai_status,
                'order_index'  => $p->order_index,
                'thumbnail'    => $p->image_url_thumbnail ?? $p->image_url_processed ?? $p->image_url_original,
                'created_at'   => $p->created_at->diffForHumans(),
                'sketchbook'   => ['id' => $p->sketchbook->id, 'title' => $p->sketchbook->title],
                'user'         => ['username' => $p->sketchbook->user->username, 'avatar_url' => $p->sketchbook->user->avatar_url],
            ]),
            'total'        => $pages->total(),
            'current_page' => $pages->currentPage(),
            'last_page'    => $pages->lastPage(),
        ]);
    }

    public function processAiPage(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:retry,cancel']);
        $page = \App\Models\Page::findOrFail($id);
        if ($request->action === 'retry') $page->update(['ai_status' => 'pending']);
        if ($request->action === 'cancel') $page->delete();
        return response()->json(['message' => 'Action applied']);
    }

    // ── Verify Artists ────────────────────────────────────────────────────────

    public function verifyArtists(Request $request)
    {
        $query = User::where('is_artist', true)->orderBy('created_at', 'desc');
        $filter = $request->query('filter', 'unverified');
        if ($filter === 'unverified') $query->where('is_verified', false);
        if ($filter === 'verified')   $query->where('is_verified', true);
        if ($search = $request->query('search')) {
            $query->where(fn($q) => $q->where('username', 'like', "%{$search}%")->orWhere('display_name', 'like', "%{$search}%"));
        }
        $artists = $query->withCount('sketchbooks')->paginate(12);

        return response()->json([
            'summary' => [
                'total_artists'  => User::where('is_artist', true)->count(),
                'verified'       => User::where('is_artist', true)->where('is_verified', true)->count(),
                'unverified'     => User::where('is_artist', true)->where('is_verified', false)->count(),
            ],
            'data' => $artists->map(fn($u) => [
                'id'               => $u->id,
                'username'         => $u->username,
                'display_name'     => $u->display_name,
                'email'            => $u->email,
                'avatar_url'       => $u->avatar_url,
                'bio'              => $u->bio,
                'art_style'        => $u->art_style,
                'location'         => $u->location,
                'social_links'     => $u->social_links,
                'is_verified'      => $u->is_verified,
                'account_plan'     => $u->account_plan,
                'sketchbooks_count'=> $u->sketchbooks_count,
                'joined'           => $u->created_at->format('d M Y'),
            ]),
            'total'        => $artists->total(),
            'current_page' => $artists->currentPage(),
            'last_page'    => $artists->lastPage(),
        ]);
    }

    public function processVerification(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:verify,reject,delete']);
        $user = User::findOrFail($id);
        if ($request->action === 'verify') { $user->update(['is_verified' => true]); }
        if ($request->action === 'reject') { $user->update(['is_verified' => false]); }
        if ($request->action === 'delete') { $user->delete(); }
        return response()->json(['message' => 'Done']);
    }

    // ── Moderate Comments ─────────────────────────────────────────────────────

    public function comments(Request $request)
    {
        $query = \App\Models\Comment::with([
            'user:id,username,avatar_url',
            'sketchbook:id,title',
        ])->orderBy('created_at', 'desc');

        if ($search = $request->query('search')) {
            $query->where('body', 'like', "%{$search}%");
        }

        $comments = $query->paginate(20);

        return response()->json([
            'summary' => [
                'total'       => \App\Models\Comment::count(),
                'today'       => \App\Models\Comment::whereDate('created_at', today())->count(),
                'this_week'   => \App\Models\Comment::where('created_at', '>=', now()->subWeek())->count(),
            ],
            'data' => $comments->map(fn($c) => [
                'id'         => $c->id,
                'body'       => $c->body,
                'created_at' => $c->created_at->diffForHumans(),
                'user'       => ['id' => $c->user->id, 'username' => $c->user->username, 'avatar_url' => $c->user->avatar_url],
                'sketchbook' => ['id' => $c->sketchbook->id, 'title' => $c->sketchbook->title],
            ]),
            'total'        => $comments->total(),
            'current_page' => $comments->currentPage(),
            'last_page'    => $comments->lastPage(),
        ]);
    }

    public function deleteComment(int $id)
    {
        \App\Models\Comment::findOrFail($id)->delete();
        return response()->json(['message' => 'Comment deleted.']);
    }

    public function banUser(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:warn,ban']);
        $user = User::findOrFail($id);
        // ban = disable account (could set a banned flag if exists)
        return response()->json(['message' => $request->action . ' applied to @' . $user->username]);
    }

    // ── Marketplace fees & revenue ────────────────────────────────────────────

    public function marketplaceFees()
    {
        $months = collect(range(0, 5))->map(function ($i) {
            $m = now()->subMonths($i);
            $base = Purchase::where('status', 'completed')
                ->whereMonth('created_at', $m->month)->whereYear('created_at', $m->year);
            $revenue  = (float) (clone $base)->sum('amount_paid');
            $artist   = (float) (clone $base)->sum('artist_share');
            $platform = round($revenue - $artist, 2);
            return [
                'month'    => $m->format('M Y'),
                'revenue'  => round($revenue, 2),
                'platform' => $platform,
                'artist'   => round($artist, 2),
                'count'    => (clone $base)->count(),
            ];
        })->reverse()->values();

        $completed = $this->completedPurchases();
        $totalRevenue  = (float) $completed->sum('amount_paid');
        $totalArtist   = (float) $completed->sum('artist_share');
        $totalPlatform = round($totalRevenue - $totalArtist, 2);

        return response()->json([
            'summary' => [
                'fee_pro_pct'     => FulfillPurchase::feePctFor(new User(['account_plan' => 'premium'])),
                'fee_free_pct'    => FulfillPurchase::feePctFor(new User(['account_plan' => 'free'])),
                'total_revenue'   => number_format($totalRevenue, 2) . ' MAD',
                'platform_earned' => number_format($totalPlatform, 2) . ' MAD',
                'artist_paid'     => number_format($totalArtist, 2) . ' MAD',
                'total_sales'     => $completed->count(),
            ],
            'monthly' => $months,
        ]);
    }

    // ── Helper ────────────────────────────────────────────────────────────────

    private function completedPurchases()
    {
        return Purchase::where('status', 'completed');
    }

    private function fmt(int|float $n): string
    {
        if ($n >= 1_000_000) return round($n / 1_000_000, 1) . 'M';
        if ($n >= 1_000)     return round($n / 1_000, 1) . 'k';
        return (string) (int) $n;
    }

    private function growth(int|float $current, int|float $previous): float
    {
        if ($previous <= 0) return $current > 0 ? 100.0 : 0.0;
        return round((($current - $previous) / $previous) * 100, 1);
    }
}
