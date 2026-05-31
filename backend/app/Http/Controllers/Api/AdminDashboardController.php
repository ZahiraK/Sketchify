<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Sketchbook;
use App\Models\Purchase;
use App\Models\Notification;
use App\Models\Payout;
use App\Models\CommentReport;
use App\Jobs\ProcessSketchbookPageJob;
use App\Services\Marketplace\FulfillPurchase;
use App\Support\SketchbookAiPipeline;
use App\Support\PlatformSettings;
use App\Support\Currency;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AdminDashboardController extends Controller
{
    // ── Dashboard overview ────────────────────────────────────────────────────
    public function getSettings()
    {
        return response()->json([
            'settings' => \App\Models\Setting::all()->pluck('value', 'key')
        ]);
    }

    public function platformStatus()
    {
        return response()->json([
            'maintenance_mode'    => PlatformSettings::isOn('maintenance_mode'),
            'allow_registrations' => PlatformSettings::isOn('allow_registrations'),
            'site_name'           => PlatformSettings::get('site_name', 'Sketchify'),
        ]);
    }

    public function updateSettings(Request $request)
    {
        $settings = $request->input('settings', []);
        foreach ($settings as $key => $value) {
            \App\Models\Setting::updateOrCreate(['key' => $key], ['value' => $value]);
        }
        \App\Support\PlatformSettings::clearCache();
        $this->flushAdminDashboardCache();
        return response()->json(['message' => 'Settings updated successfully']);
    }

    public function changeAdminEmail(Request $request)
    {
        $request->validate([
            'email'    => 'required|email|unique:users,email,' . $request->user()->id,
            'password' => 'required',
        ]);

        $admin = $request->user();

        if (!\Hash::check($request->password, $admin->password)) {
            return response()->json(['message' => 'Current password is incorrect.'], 422);
        }

        $admin->update(['email' => $request->email]);

        return response()->json(['message' => 'Email updated successfully.', 'email' => $admin->email]);
    }

    public function clearPendingSketchbooks()
    {
        $count = Sketchbook::where('review_status', 'rejected')->count();

        return response()->json([
            'message' => 'Content is auto-published after AI validation. Use Hide on individual sketchbooks when intervention is needed.',
            'hidden_count' => $count,
        ]);
    }

    public function resetAllSessions()
    {
        \DB::table('personal_access_tokens')->delete();
        return response()->json(['message' => 'All user sessions have been reset.']);
    }

    public function stats()
    {
        return response()->json(
            Cache::remember('admin:dashboard:stats', 45, fn () => $this->buildDashboardStats())
        );
    }

    private function buildDashboardStats(): array
    {
        $now  = now();
        $prev = now()->subMonth();

        $monthStart     = $now->copy()->startOfMonth();
        $monthEnd       = $now->copy()->endOfMonth();
        $prevMonthStart = $prev->copy()->startOfMonth();
        $prevMonthEnd   = $prev->copy()->endOfMonth();
        $activeSince    = $now->copy()->subDays(30);

        $userStats = User::query()->selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as created_this_month,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as created_last_month,
            SUM(CASE WHEN updated_at >= ? THEN 1 ELSE 0 END) as active_users,
            SUM(CASE WHEN is_artist = 1 AND is_verified = 0 THEN 1 ELSE 0 END) as unverified_artists,
            SUM(CASE WHEN is_artist = 1 AND balance > 0 THEN 1 ELSE 0 END) as pending_payouts
        ', [$monthStart, $monthEnd, $prevMonthStart, $prevMonthEnd, $activeSince])->first();

        $sketchbookStats = Sketchbook::query()->selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as created_this_month,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as created_last_month,
            SUM(CASE WHEN review_status = "rejected" THEN 1 ELSE 0 END) as hidden,
            SUM(CASE WHEN review_status = "rejected" AND admin_hidden_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as hidden_this_month,
            SUM(CASE WHEN review_status = "rejected" AND admin_hidden_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as hidden_last_month,
            SUM(CASE WHEN is_for_sale = 1 THEN 1 ELSE 0 END) as listings_live
        ', [
            $monthStart, $monthEnd,
            $prevMonthStart, $prevMonthEnd,
            $monthStart, $monthEnd,
            $prevMonthStart, $prevMonthEnd,
        ])->first();

        $pageStats = \App\Models\Page::query()->selectRaw('
            SUM(CASE WHEN ai_status = "failed" THEN 1 ELSE 0 END) as failed_pages,
            COUNT(DISTINCT CASE WHEN ai_status = "failed" THEN sketchbook_id END) as ai_issue_books
        ')->first();

        $purchaseStats = Purchase::where('status', 'completed')->selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN amount_paid ELSE 0 END) as sales_this_month,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN amount_paid ELSE 0 END) as sales_last_month,
            SUM(CASE WHEN created_at BETWEEN ? AND ? THEN amount_paid - artist_share ELSE 0 END) as fees_this_month
        ', [$monthStart, $monthEnd, $prevMonthStart, $prevMonthEnd, $monthStart, $monthEnd])->first();

        $totalUsers        = (int) ($userStats->total ?? 0);
        $totalSketchbooks  = (int) ($sketchbookStats->total ?? 0);
        $hiddenByAdmin     = (int) ($sketchbookStats->hidden ?? 0);
        $failedAiPages     = (int) ($pageStats->failed_pages ?? 0);
        $aiIssueBooks      = (int) ($pageStats->ai_issue_books ?? 0);
        $salesThisMonth    = (float) ($purchaseStats->sales_this_month ?? 0);
        $salesLastMonth    = (float) ($purchaseStats->sales_last_month ?? 0);
        $usersThisMonthNew = (int) ($userStats->created_this_month ?? 0);
        $usersLastMonth    = (int) ($userStats->created_last_month ?? 0);
        $sbThisMonth       = (int) ($sketchbookStats->created_this_month ?? 0);
        $sbLastMonth       = (int) ($sketchbookStats->created_last_month ?? 0);
        $hiddenThisMonth   = (int) ($sketchbookStats->hidden_this_month ?? 0);
        $hiddenLastMonth   = (int) ($sketchbookStats->hidden_last_month ?? 0);

        $attentionRows = Sketchbook::with('user:id,username,avatar_url')
            ->where(function ($q) {
                $q->where('review_status', 'rejected')
                    ->orWhereHas('pages', fn($pq) => $pq->where('ai_status', 'failed'));
            })
            ->orderByDesc('updated_at')
            ->take(5)
            ->get();

        $aiByBook = SketchbookAiPipeline::pageSummariesFor($attentionRows->pluck('id')->all());

        $needsAttention = $attentionRows->map(function ($sb) use ($aiByBook) {
            $ai = $aiByBook[$sb->id] ?? SketchbookAiPipeline::emptyPageSummary();

            return [
                'id'            => $sb->id,
                'title'         => $sb->title,
                'username'      => $sb->user?->username ?? 'Unknown',
                'avatar'        => $sb->user?->avatar_url,
                'review_status' => $sb->review_status,
                'issue'         => $sb->review_status === 'rejected'
                    ? 'hidden'
                    : ($ai['failed'] > 0 ? 'ai_failed' : 'ai_pending'),
                'issue_label'   => $sb->review_status === 'rejected'
                    ? 'Hidden by admin'
                    : "{$ai['failed']} failed page(s)",
                'time'          => ($sb->admin_hidden_at ?? $sb->updated_at)?->diffForHumans(),
            ];
        });

        $recentPurchases = Purchase::with(['buyer:id,display_name,username', 'sketchbook:id,title'])
            ->where('status', 'completed')
            ->orderByDesc('created_at')
            ->take(5)
            ->get()
            ->map(fn($p) => [
                'id'               => $p->id,
                'sketchbook_title' => $p->sketchbook->title ?? 'Deleted Sketchbook',
                'buyer_name'       => $p->buyer->display_name ?? $p->buyer->username ?? 'Unknown',
                'license_type'     => $p->license_type,
                'amount'           => number_format($p->amount_paid, 2),
                'time'             => $p->created_at->diffForHumans(),
            ]);

        $actionQueue = [
            'failed_ai'          => $failedAiPages,
            'ai_issue_books'     => $aiIssueBooks,
            'hidden_by_admin'    => $hiddenByAdmin,
            'unverified_artists' => (int) ($userStats->unverified_artists ?? 0),
            'pending_payouts'    => (int) Payout::whereIn('status', ['requested', 'approved'])->count(),
            'pending_reports'    => (int) CommentReport::where('status', 'pending')->count(),
        ];

        return [
            'stat_cards' => [
                'total_users' => [
                    'value'  => $this->fmt($totalUsers),
                    'growth' => $this->growth($usersThisMonthNew, $usersLastMonth),
                ],
                'sketchbooks' => [
                    'value'  => $this->fmt($totalSketchbooks),
                    'growth' => $this->growth($sbThisMonth, $sbLastMonth),
                ],
                'failed_ai' => [
                    'value'  => $failedAiPages,
                    'growth' => null,
                    'label'  => 'Failed AI pages',
                ],
                'hidden_by_admin' => [
                    'value'  => $hiddenByAdmin,
                    'growth' => $this->growth($hiddenThisMonth, $hiddenLastMonth),
                    'label'  => 'Hidden by admin',
                ],
                'sales' => [
                    'value'  => Currency::format($salesThisMonth),
                    'growth' => $this->growth($salesThisMonth, $salesLastMonth),
                ],
            ],
            'recent_sketchbooks' => $needsAttention,
            'needs_attention'    => $needsAttention,
            'recent_purchases'   => $recentPurchases,
            'action_queue'       => $actionQueue,
            'user_state' => [
                'active_users'        => number_format((int) ($userStats->active_users ?? 0)),
                'failed_ai_pages'     => number_format($failedAiPages),
                'hidden_by_admin'     => number_format($hiddenByAdmin),
                'purchases_total'     => number_format((int) ($purchaseStats->total ?? 0)),
                'listings_live'       => number_format((int) ($sketchbookStats->listings_live ?? 0)),
                'earnings_month'      => number_format($salesThisMonth, 2),
                'platform_fees_month' => number_format((float) ($purchaseStats->fees_this_month ?? 0), 2),
            ],
        ];
    }

    private function flushAdminDashboardCache(): void
    {
        Cache::forget('admin:dashboard:stats');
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

    public function notificationUnreadCount(Request $request)
    {
        $count = Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->count();

        return response()->json(['unread_count' => $count]);
    }

    public function notifications(Request $request)
    {
        $user = $request->user();

        // Fetch PERSISTENT notifications for this admin
        $notifs = \App\Models\Notification::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->take(15)
            ->get();

        $unreadCount = \App\Models\Notification::where('user_id', $user->id)
            ->whereNull('read_at')
            ->count();

        $formatted = $notifs->map(fn($n) => [
            'id'      => $n->id,
            'type'    => $n->type,
            'message' => $n->data['message'] ?? 'New system event',
            'sub'     => $n->data['sub'] ?? '',
            'avatar'  => $n->data['avatar'] ?? null,
            'link_id' => $n->data['link_id'] ?? null,
            'is_read' => !is_null($n->read_at),
            'time'    => $n->created_at->diffForHumans(),
        ]);

        return response()->json([
            'notifications' => $formatted,
            'unread_count'  => $unreadCount,
        ]);
    }

    public function clearNotifications(Request $request)
    {
        \App\Models\Notification::where('user_id', $request->user()->id)
            ->whereNull('read_at')
            ->update(['read_at' => now()]);

        return response()->json(['message' => 'All notifications cleared']);
    }

    public function markNotificationRead(Request $request, int $id)
    {
        \App\Models\Notification::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->update(['read_at' => now()]);

        return response()->json(['message' => 'Notification marked as read']);
    }

    public function deleteNotification(Request $request, int $id)
    {
        \App\Models\Notification::where('user_id', $request->user()->id)
            ->where('id', $id)
            ->delete();

        return response()->json(['message' => 'Notification deleted']);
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

        $summary = User::selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN is_artist = 1 THEN 1 ELSE 0 END) as artists,
            SUM(CASE WHEN is_verified = 1 THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN account_plan = "premium" THEN 1 ELSE 0 END) as premium
        ')->first()->toArray();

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
                'is_banned'        => $u->is_banned,
                'sketchbooks_count'=> $u->sketchbooks_count,
                'joined'           => $u->created_at->format('d M Y'),
            ]),
            'total'        => $users->total(),
            'current_page' => $users->currentPage(),
            'last_page'    => $users->lastPage(),
            'summary'      => $summary,
        ]);
    }

    // ── Sketchbooks list ──────────────────────────────────────────────────────

    public function sketchbooks(Request $request)
    {
        $query = Sketchbook::with('user:id,username,avatar_url')->orderBy('created_at', 'desc');

        if ($status = $request->query('status')) {
            match ($status) {
                'hidden' => $query->where('review_status', 'rejected'),
                'live'   => $query->where('visibility', 'public')->where('review_status', '!=', 'rejected'),
                'listed' => $query->where('is_for_sale', true),
                'ai_issues' => $query->whereHas('pages', fn($q) => $q->whereIn('ai_status', ['failed', 'pending', 'processing'])),
                default  => in_array($status, ['pending', 'approved', 'rejected'])
                    ? $query->where('review_status', $status)
                    : null,
            };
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

        $summary = Sketchbook::selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN review_status = "rejected" THEN 1 ELSE 0 END) as hidden,
            SUM(CASE WHEN visibility = "public" AND review_status != "rejected" THEN 1 ELSE 0 END) as live,
            SUM(CASE WHEN is_for_sale = 1 THEN 1 ELSE 0 END) as listed
        ')->first()->toArray();

        $summary['ai_issues'] = (int) \App\Models\Page::where('ai_status', 'failed')
            ->distinct('sketchbook_id')
            ->count('sketchbook_id');

        $aiByBook = SketchbookAiPipeline::pageSummariesFor(
            $sketchbooks->getCollection()->pluck('id')->all()
        );

        return response()->json([
            'data' => $sketchbooks->map(function ($sb) use ($aiByBook) {
                $ai = $aiByBook[$sb->id] ?? SketchbookAiPipeline::emptyPageSummary();
                return [
                'id'            => $sb->id,
                'title'         => $sb->title,
                'cover_image'   => $sb->cover_image_url,
                'cover_color'   => $sb->cover_color,
                'review_status' => $sb->review_status,
                'visibility'    => $sb->visibility,
                'is_for_sale'   => $sb->is_for_sale,
                'allow_comments'=> $sb->allow_comments,
                'admin_hidden_reason' => $sb->admin_hidden_reason,
                'ai_failed'     => $ai['failed'],
                'ai_pending'    => $ai['pending'] + $ai['processing'],
                'price'         => $sb->price,
                'price_personal'    => $sb->price_personal,
                'price_commercial'  => $sb->price_commercial,
                'total_sales'   => $sb->total_sales,
                'technique_tags'=> is_array($sb->technique_tags) ? $sb->technique_tags : (json_decode(($sb instanceof \Illuminate\Database\Eloquent\Model ? $sb->getRawOriginal('technique_tags') : ($sb->technique_tags ?? '[]')) ?? '[]', true) ?? []),
                'likes_count'   => $sb->likes_count,
                'views_count'   => $sb->views_count,
                'created_at'    => $sb->created_at->format('d M Y'),
                'user'          => ['username' => $sb->user->username, 'avatar_url' => $sb->user->avatar_url],
            ];
            }),
            'total'        => $sketchbooks->total(),
            'current_page' => $sketchbooks->currentPage(),
            'last_page'    => $sketchbooks->lastPage(),
            'summary'      => $summary,
        ]);
    }

    public function sketchbookDetail(int $id)
    {
        $sb = Sketchbook::with(['user:id,username,display_name,avatar_url', 'pages'])->findOrFail($id);
        $ai = SketchbookAiPipeline::pageSummary($sb->id);
        $username = $sb->user?->username;

        return response()->json([
            'id'             => $sb->id,
            'title'          => $sb->title,
            'description'    => $sb->description,
            'cover_image'    => $sb->cover_image_url,
            'cover_color'    => $sb->cover_color,
            'review_status'  => $sb->review_status,
            'visibility'     => $sb->visibility,
            'is_for_sale'    => $sb->is_for_sale,
            'allow_comments' => $sb->allow_comments,
            'admin_hidden_reason' => $sb->admin_hidden_reason,
            'admin_hidden_at'=> $sb->admin_hidden_at?->diffForHumans(),
            'ai_summary'     => $ai,
            'reader_url'     => $username ? "/profile/{$username}/sketchbook/{$sb->id}/read" : null,
            'listing_url'    => ($username && $sb->is_for_sale) ? "/marketplace/{$username}/{$sb->id}" : null,
            'profile_url'    => $username ? "/profile/{$username}" : null,
            'price'          => $sb->price,
            'price_personal'   => $sb->price_personal,
            'price_commercial' => $sb->price_commercial,
            'marketplace_description' => $sb->marketplace_description,
            'total_sales'    => $sb->total_sales,
            'purchase_count' => Purchase::where('sketchbook_id', $sb->id)->where('status', 'completed')->count(),
            'purchase_revenue' => number_format(
                (float) Purchase::where('sketchbook_id', $sb->id)->where('status', 'completed')->sum('amount_paid'),
                2
            ) . ' USD',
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
                'ai_failure_reason' => $p->ai_failure_reason,
            ]),
        ]);
    }

    public function reviewSketchbook(Request $request, int $id)
    {
        $request->validate(['status' => 'required|in:approved,rejected,pending']);

        if ($request->status === 'rejected') {
            return $this->moderateSketchbook(
                $request->merge(['action' => 'hide', 'reason' => $request->input('reason', 'Hidden by admin')]),
                $id
            );
        }

        if ($request->status === 'approved') {
            return $this->moderateSketchbook($request->merge(['action' => 'restore']), $id);
        }

        Sketchbook::findOrFail($id)->update(['review_status' => 'pending']);
        $this->flushAdminDashboardCache();
        return response()->json(['message' => 'Status updated.', 'status' => 'pending']);
    }

    public function moderateSketchbook(Request $request, int $id)
    {
        $request->validate([
            'action' => 'required|in:hide,restore,unlist,approve_listing,reject_listing,disable_comments,enable_comments',
            'reason' => 'nullable|string|max:500',
        ]);

        $sb = Sketchbook::with('user')->findOrFail($id);

        switch ($request->action) {
            case 'hide':
                $reason = $request->input('reason') ?: 'Hidden by admin';
                $sb->update([
                    'review_status'       => 'rejected',
                    'visibility'          => 'private',
                    'is_for_sale'         => false,
                    'admin_hidden_reason' => $reason,
                    'admin_hidden_at'     => now(),
                ]);
                if ($sb->user) {
                    Notification::create([
                        'user_id' => $sb->user_id,
                        'type'    => 'system_alert',
                        'data'    => [
                            'title'    => 'Sketchbook hidden',
                            'subtitle' => "\"{$sb->title}\" was hidden by moderation. Reason: {$reason}",
                            'sketchbook_id' => $sb->id,
                        ],
                    ]);
                }
                $message = 'Sketchbook hidden from public view.';
                break;

            case 'restore':
                $sb->update([
                    'review_status'       => 'approved',
                    'admin_hidden_reason' => null,
                    'admin_hidden_at'     => null,
                ]);
                if ($sb->user) {
                    Notification::create([
                        'user_id' => $sb->user_id,
                        'type'    => 'system_alert',
                        'data'    => [
                            'title'    => 'Sketchbook restored',
                            'subtitle' => "\"{$sb->title}\" is cleared for publishing again. You can set visibility when ready.",
                            'sketchbook_id' => $sb->id,
                        ],
                    ]);
                }
                $message = 'Sketchbook restored. Artist controls visibility.';
                break;

            case 'unlist':
                $sb->update(['is_for_sale' => false, 'marketplace_pending' => false]);
                $message = 'Removed from marketplace listings.';
                break;

            case 'approve_listing':
                if (!$sb->price_personal) {
                    return response()->json(['message' => 'Listing has no price set.'], 422);
                }
                $wasLive = $sb->is_for_sale;
                $sb->update([
                    'is_for_sale'         => true,
                    'marketplace_pending' => false,
                    'is_marketplace_boosted' => $sb->user?->isPro() ?? false,
                ]);
                if (!$wasLive && $sb->user) {
                    $sb->user->increment('marketplace_listings_count');
                    \App\Jobs\GenerateDownloadJob::dispatch($sb);
                    Notification::create([
                        'user_id' => $sb->user_id,
                        'type'    => 'system_alert',
                        'data'    => [
                            'title'    => 'Listing approved',
                            'subtitle' => "\"{$sb->title}\" is now live on the marketplace.",
                            'sketchbook_id' => $sb->id,
                        ],
                    ]);
                }
                $message = 'Marketplace listing approved and live.';
                break;

            case 'reject_listing':
                $sb->update(['is_for_sale' => false, 'marketplace_pending' => false]);
                if ($sb->user) {
                    Notification::create([
                        'user_id' => $sb->user_id,
                        'type'    => 'system_alert',
                        'data'    => [
                            'title'    => 'Listing not approved',
                            'subtitle' => "\"{$sb->title}\" was not approved for the marketplace.",
                            'sketchbook_id' => $sb->id,
                        ],
                    ]);
                }
                $message = 'Marketplace listing rejected.';
                break;

            case 'disable_comments':
                $sb->update(['allow_comments' => false]);
                $message = 'Comments disabled on this sketchbook.';
                break;

            case 'enable_comments':
                $sb->update(['allow_comments' => true]);
                $message = 'Comments enabled on this sketchbook.';
                break;

            default:
                $message = 'Action applied.';
        }

        $sb->refresh();

        $this->flushAdminDashboardCache();

        return response()->json([
            'message' => $message,
            'sketchbook' => [
                'id'             => $sb->id,
                'review_status'  => $sb->review_status,
                'visibility'     => $sb->visibility,
                'is_for_sale'    => $sb->is_for_sale,
                'allow_comments' => $sb->allow_comments,
                'admin_hidden_reason' => $sb->admin_hidden_reason,
            ],
        ]);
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
        $tags = Cache::remember('admin_technique_tags', 3600, function () {
            return Sketchbook::whereNotNull('technique_tags')
                ->get(['technique_tags'])
                ->flatMap(fn($sb) => is_array($sb->technique_tags) ? $sb->technique_tags : [])
                ->filter(fn($t) => is_string($t) && strlen(trim($t)) > 0)
                ->map(fn($t) => trim($t))
                ->unique()->sort()->values();
        });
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
        
        $now = now();
        $res = Purchase::where('status', 'completed')
            ->selectRaw('
                COUNT(*) as total_sales,
                SUM(amount_paid) as total_revenue,
                SUM(CASE WHEN created_at >= ? THEN amount_paid ELSE 0 END) as month_revenue,
                SUM(amount_paid - artist_share) as platform_fees
            ', [$now->startOfMonth()->toDateTimeString()])
            ->first();

        $summary = [
            'total_revenue' => number_format((float) ($res->total_revenue ?? 0), 2) . ' USD',
            'month_revenue' => number_format((float) ($res->month_revenue ?? 0), 2) . ' USD',
            'platform_fees' => number_format((float) ($res->platform_fees ?? 0), 2) . ' USD',
            'total_sales'   => $res->total_sales ?? 0,
        ];

        return response()->json([
            'summary' => $summary,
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

        $csv = "ID,Buyer,Artist,Sketchbook,License,Amount Paid (USD),Artist Share (USD),Platform Fee (USD),Fee %,Status,Date\n";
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
            ->where(fn ($q) => $q->where('is_for_sale', true)->orWhere('marketplace_pending', true))
            ->orderByDesc('marketplace_pending')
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

        $totalListings = Sketchbook::where('is_for_sale', true)->count();
        $pendingListings = Sketchbook::where('marketplace_pending', true)->count();
        $res = Purchase::where('status', 'completed')
            ->selectRaw('COUNT(*) as total_sales, SUM(amount_paid) as total_revenue')
            ->first();

        $summary = [
            'total_listings'   => $totalListings,
            'pending_listings' => $pendingListings,
            'total_revenue'    => number_format((float) ($res->total_revenue ?? 0), 2) . ' USD',
            'total_sales'      => $res->total_sales ?? 0,
        ];

        return response()->json([
            'summary' => $summary,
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
                'marketplace_pending' => (bool) $sb->marketplace_pending,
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
            'revenue_generated'    => number_format($revenue, 2) . ' USD',
            'actions_this_week'    => $actionsWk,
        ]);
    }

    // ── Art styles (from users) ───────────────────────────────────────────────

    public function artStyles()
    {
        $styles = Cache::remember('admin_art_styles', 3600, function () {
            return User::where('is_artist', true)
                ->whereNotNull('art_style')
                ->where('art_style', '!=', '')
                ->distinct()->pluck('art_style')->sort()->values();
        });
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
                'technique_tags'=> is_array($sb->technique_tags) ? $sb->technique_tags : (json_decode(($sb instanceof \Illuminate\Database\Eloquent\Model ? $sb->getRawOriginal('technique_tags') : ($sb->technique_tags ?? '[]')) ?? '[]', true) ?? []),
                'time'          => $sb->updated_at->diffForHumans(),
                'user'          => ['username' => $sb->user->username, 'avatar_url' => $sb->user->avatar_url],
            ]);
        return response()->json(['data' => $items]);
    }

    // ── Payouts ───────────────────────────────────────────────────────────────

    public function payouts(Request $request)
    {
        $view = $request->query('view', 'pending');
        $statuses = $view === 'history'
            ? ['paid', 'rejected']
            : ['requested', 'approved'];

        $query = Payout::with('artist:id,username,display_name,avatar_url,account_plan,stripe_account_id')
            ->whereIn('status', $statuses)
            ->orderByDesc('created_at');

        if ($search = $request->query('search')) {
            $query->whereHas('artist', fn($q) => $q
                ->where('username', 'like', "%{$search}%")
                ->orWhere('display_name', 'like', "%{$search}%"));
        }

        $payouts = $query->paginate(15);

        $pendingStats = Payout::whereIn('status', ['requested', 'approved'])
            ->selectRaw('COUNT(*) as pending_count, COALESCE(SUM(amount), 0) as pending_total')
            ->first();

        $paidThisMonth = Payout::where('status', 'paid')
            ->whereMonth('paid_at', now()->month)
            ->whereYear('paid_at', now()->year)
            ->sum('amount');

        $pendingReports = CommentReport::where('status', 'pending')->count();

        $summary = [
            'pending_total'   => number_format((float) ($pendingStats->pending_total ?? 0), 2) . ' USD',
            'paid_this_month' => number_format((float) $paidThisMonth, 2) . ' USD',
            'pending_artists' => (int) ($pendingStats->pending_count ?? 0),
            'pending_reports' => $pendingReports,
        ];

        return response()->json([
            'summary' => $summary,
            'view'    => $view,
            'data' => $payouts->map(fn($p) => [
                'id'           => $p->id,
                'artist_id'    => $p->artist_id,
                'username'     => $p->artist?->username,
                'display_name' => $p->artist?->display_name,
                'avatar_url'   => $p->artist?->avatar_url,
                'amount'       => number_format((float) $p->amount, 2),
                'status'       => $p->status,
                'payout_email' => $p->payout_email,
                'method'       => $p->method === 'stripe' ? 'Connected' : 'Manual',
                'account_plan' => $p->artist?->account_plan,
                'requested_at' => $p->created_at?->format('d M Y'),
                'paid_at'      => $p->paid_at?->format('d M Y'),
            ]),
            'total'        => $payouts->total(),
            'current_page' => $payouts->currentPage(),
            'last_page'    => $payouts->lastPage(),
        ]);
    }

    public function processPayout(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:approve,reject,mark_paid']);

        $payout = Payout::with('artist')->findOrFail($id);
        $admin  = $request->user();

        if ($request->action === 'approve') {
            if ($payout->status !== 'requested') {
                return response()->json(['message' => 'Only requested payouts can be approved.'], 422);
            }
            $payout->update(['status' => 'approved']);
            $this->flushAdminDashboardCache();
            return response()->json(['message' => 'Payout approved for @' . ($payout->artist?->username ?? 'artist')]);
        }

        if ($request->action === 'reject') {
            if ($payout->status === 'paid') {
                return response()->json(['message' => 'Paid payouts cannot be rejected.'], 422);
            }
            $payout->update([
                'status'   => 'rejected',
                'admin_id' => $admin->id,
                'notes'    => $request->input('notes'),
            ]);
            $this->flushAdminDashboardCache();
            return response()->json(['message' => 'Payout rejected for @' . ($payout->artist?->username ?? 'artist')]);
        }

        if (!in_array($payout->status, ['requested', 'approved'], true)) {
            return response()->json(['message' => 'This payout is already finalized.'], 422);
        }

        try {
            DB::transaction(function () use ($payout, $admin) {
                $artist = User::where('id', $payout->artist_id)->lockForUpdate()->firstOrFail();
                $amount = (float) $payout->amount;

                if ((float) $artist->balance < $amount) {
                    throw new \RuntimeException('Artist balance is lower than the payout amount.');
                }

                $artist->update(['balance' => round((float) $artist->balance - $amount, 2)]);

                $payout->update([
                    'status'   => 'paid',
                    'admin_id' => $admin->id,
                    'paid_at'  => now(),
                ]);
            });
        } catch (\RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        $this->flushAdminDashboardCache();

        return response()->json([
            'message' => 'Payout marked paid for @' . ($payout->artist?->username ?? 'artist'),
        ]);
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

        $summary = \App\Models\Page::selectRaw('
            SUM(CASE WHEN ai_status = "pending" THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN ai_status = "processing" THEN 1 ELSE 0 END) as processing,
            SUM(CASE WHEN ai_status = "completed" THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN ai_status = "failed" THEN 1 ELSE 0 END) as failed
        ')->first()->toArray();

        return response()->json([
            'summary' => $summary,
            'data'    => $pages->map(fn($p) => [
                'id'           => $p->id,
                'ai_status'    => $p->ai_status,
                'ai_failure_reason' => $p->ai_failure_reason,
                'sketchbook_id' => $p->sketchbook_id,
                'order_index'  => $p->order_index,
                'thumbnail'    => $p->image_url_thumbnail ?? $p->image_url_processed ?? $p->image_url_original,
                'created_at'   => $p->created_at?->diffForHumans() ?? 'Unknown',
                'sketchbook'   => [
                    'id'    => $p->sketchbook?->id,
                    'title' => $p->sketchbook?->title ?? 'Deleted Sketchbook'
                ],
                'user'         => [
                    'username'   => $p->sketchbook?->user?->username ?? 'Unknown',
                    'avatar_url' => $p->sketchbook?->user?->avatar_url
                ],
            ]),
            'total'        => $pages->total(),
            'current_page' => $pages->currentPage(),
            'last_page'    => $pages->lastPage(),
        ]);
    }

    public function processAiPage(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:retry,remove']);

        $page = \App\Models\Page::findOrFail($id);

        if ($request->action === 'retry') {
            $page->update(['ai_status' => 'pending', 'ai_failure_reason' => null]);

            if (app()->environment('local', 'testing')) {
                ProcessSketchbookPageJob::dispatchSync($page->fresh());
            } else {
                ProcessSketchbookPageJob::dispatch($page->fresh());
            }

            $this->flushAdminDashboardCache();

            return response()->json(['message' => 'Page queued for AI reprocessing.']);
        }

        $page->delete();

        $this->flushAdminDashboardCache();

        return response()->json(['message' => 'Page removed.']);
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

        $summary = User::where('is_artist', true)->selectRaw('
            COUNT(*) as total_artists,
            SUM(CASE WHEN is_verified = 1 THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN is_verified = 0 THEN 1 ELSE 0 END) as unverified
        ')->first()->toArray();

        return response()->json([
            'summary' => $summary,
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

        $summary = \App\Models\Comment::selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as today,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as this_week
        ', [today()->toDateTimeString(), now()->subWeek()->toDateTimeString()])
        ->first()->toArray();

        $summary['pending'] = CommentReport::where('status', 'pending')->count();

        return response()->json([
            'summary' => $summary,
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
        CommentReport::where('comment_id', $id)->update([
            'status'      => 'reviewed',
            'reviewed_at' => now(),
        ]);
        $this->flushAdminDashboardCache();
        return response()->json(['message' => 'Comment deleted.']);
    }

    public function commentReports(Request $request)
    {
        $status = $request->query('status', 'pending');
        $query  = CommentReport::with([
            'comment.user:id,username,avatar_url',
            'comment.sketchbook:id,title',
            'reporter:id,username,avatar_url',
        ])->orderByDesc('created_at');

        if ($status !== 'all') {
            $query->where('status', $status);
        }

        if ($search = $request->query('search')) {
            $query->whereHas('comment', fn($q) => $q->where('body', 'like', "%{$search}%"));
        }

        $reports = $query->paginate(20);

        $summary = CommentReport::selectRaw('
            COUNT(*) as total,
            SUM(CASE WHEN status = "pending" THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN created_at >= ? THEN 1 ELSE 0 END) as today
        ', [today()->toDateTimeString()])->first()->toArray();

        return response()->json([
            'summary' => $summary,
            'data' => $reports->map(fn($r) => [
                'id'         => $r->id,
                'status'     => $r->status,
                'reason'     => $r->reason,
                'created_at' => $r->created_at->diffForHumans(),
                'comment'    => [
                    'id'   => $r->comment?->id,
                    'body' => $r->comment?->body,
                    'user' => [
                        'id'       => $r->comment?->user?->id,
                        'username' => $r->comment?->user?->username,
                        'avatar_url' => $r->comment?->user?->avatar_url,
                    ],
                    'sketchbook' => [
                        'id'    => $r->comment?->sketchbook?->id,
                        'title' => $r->comment?->sketchbook?->title,
                    ],
                ],
                'reporter' => [
                    'id'       => $r->reporter?->id,
                    'username' => $r->reporter?->username,
                    'avatar_url' => $r->reporter?->avatar_url,
                ],
            ]),
            'total'        => $reports->total(),
            'current_page' => $reports->currentPage(),
            'last_page'    => $reports->lastPage(),
        ]);
    }

    public function processCommentReport(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:dismiss,reviewed,delete_comment']);

        $report = CommentReport::with('comment')->findOrFail($id);
        $admin  = $request->user();

        if ($request->action === 'delete_comment' && $report->comment) {
            $report->comment->delete();
        }

        $report->update([
            'status'      => $request->action === 'dismiss' ? 'dismissed' : 'reviewed',
            'reviewed_by' => $admin->id,
            'reviewed_at' => now(),
        ]);

        if ($request->action === 'delete_comment') {
            CommentReport::where('comment_id', $report->comment_id)->update([
                'status'      => 'reviewed',
                'reviewed_by' => $admin->id,
                'reviewed_at' => now(),
            ]);
        }

        $this->flushAdminDashboardCache();

        return response()->json(['message' => 'Report updated.']);
    }

    public function banUser(Request $request, int $id)
    {
        $request->validate(['action' => 'required|in:warn,ban,unban']);
        $user = User::findOrFail($id);
        
        if ($request->action === 'ban') {
            $user->update(['is_banned' => true]);
            $msg = 'User @' . $user->username . ' has been banned.';
        } elseif ($request->action === 'unban') {
            $user->update(['is_banned' => false]);
            $msg = 'User @' . $user->username . ' has been unbanned.';
        } else {
            Notification::create([
                'user_id' => $user->id,
                'type'    => 'system_alert',
                'data'    => [
                    'title'    => 'Community guidelines reminder',
                    'subtitle' => 'An admin sent a warning about your activity on Sketchify. Please review our community guidelines.',
                ],
            ]);
            $msg = 'Warning issued to @' . $user->username;
        }

        return response()->json(['message' => $msg]);
    }

    // ── Marketplace fees & revenue ────────────────────────────────────────────

    public function marketplaceFees()
    {
        // Grouped query for last 6 months
        $monthly = Purchase::where('status', 'completed')
            ->where('created_at', '>=', now()->subMonths(6))
            ->selectRaw('
                DATE_FORMAT(created_at, "%b %Y") as month_label,
                SUM(amount_paid) as revenue,
                SUM(artist_share) as artist,
                COUNT(*) as count
            ')
            ->groupBy('month_label')
            ->orderByRaw('MIN(created_at) DESC')
            ->get()
            ->map(fn($r) => [
                'month'    => $r->month_label,
                'revenue'  => round((float) $r->revenue, 2),
                'platform' => round((float) $r->revenue - (float) $r->artist, 2),
                'artist'   => round((float) $r->artist, 2),
                'count'    => (int) $r->count,
            ]);

        $totals = Purchase::where('status', 'completed')
            ->selectRaw('
                SUM(amount_paid) as total_revenue,
                SUM(artist_share) as total_artist,
                COUNT(*) as total_sales
            ')
            ->first();

        $totalRevenue  = (float) ($totals->total_revenue ?? 0);
        $totalArtist   = (float) ($totals->total_artist ?? 0);
        $totalPlatform = round($totalRevenue - $totalArtist, 2);

        return [
            'summary' => [
                'fee_pro_pct'     => FulfillPurchase::feePctFor(new User(['account_plan' => 'premium'])),
                'fee_free_pct'    => FulfillPurchase::feePctFor(new User(['account_plan' => 'free'])),
                'total_revenue'   => number_format($totalRevenue, 2) . ' USD',
                'platform_earned' => number_format($totalPlatform, 2) . ' USD',
                'artist_paid'     => number_format($totalArtist, 2) . ' USD',
                'total_sales'     => (int) ($totals->total_sales ?? 0),
            ],
            'monthly' => $monthly,
        ];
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
