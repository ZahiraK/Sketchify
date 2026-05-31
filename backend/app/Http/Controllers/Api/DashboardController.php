<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\Currency;
use App\Models\Sketchbook;
use App\Models\Purchase;
use App\Models\Notification;
use App\Services\Marketplace\FulfillPurchase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * GET /api/artist/dashboard/stats
     *
     * Returns everything the ArtistDashboard.jsx needs:
     *  - 4 stat cards (sketchbooks, followers, monthly sales, wallet)
     *  - Recent activity feed
     *  - Storage usage
     *  - Monthly sales chart data (12 months)
     */
    public function stats(Request $request)
    {
        $user = $request->user();

        $this->backfillMissingSaleNotifications($user);

        return response()->json([
            'stats'      => $this->getStats($user),
            'activities' => $this->getRecentActivities($user),
            'storage'    => $this->getStorage($user),
            'chart'      => $this->getMonthlySalesChart($user),
        ]);
    }

    // ── STAT CARDS ────────────────────────────────────────────────────────────

    private function getStats($user): array
    {
        // Total sketchbooks (non-archived)
        $totalSketchbooks = Sketchbook::where('user_id', $user->id)
            ->where('is_archived', false)
            ->count();

        // Followers count
        $followersCount = DB::table('follows')
            ->where('followed_id', $user->id)
            ->count();

        // Monthly sales — sum of artist earnings this calendar month
        $monthlySales = Purchase::where('artist_id', $user->id)
            ->where('status', 'completed')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('artist_share');

        // Wallet balance from user record
        $walletBalance = $user->balance ?? 0.00;

        // Format followers nicely: 15000 → "15k", 1500000 → "1.5M"
        $followersFormatted = $this->formatCount($followersCount);

        return [
            'total_sketchbooks' => $totalSketchbooks,
            'followers'         => $followersFormatted,
            'monthly_sales'     => number_format($monthlySales, 2),
            'wallet_balance'    => number_format($walletBalance, 2),
        ];
    }

    // ── RECENT ACTIVITY ───────────────────────────────────────────────────────

    private function getRecentActivities($user): array
    {
        $notifications = Notification::where('user_id', $user->id)
            ->orderByDesc('created_at')
            ->take(10)
            ->get();

        $activities = $notifications->map(function ($notification) {
            return $this->formatActivityFromNotification($notification);
        })->keyBy(fn ($item) => $item['key']);

        // Backfill recent completed sales that pre-date notification wiring
        $recentSales = Purchase::where('artist_id', $user->id)
            ->where('status', 'completed')
            ->with(['sketchbook:id,title', 'buyer:id,username,display_name'])
            ->latest()
            ->take(10)
            ->get();

        foreach ($recentSales as $purchase) {
            $key = 'sale_success:' . $purchase->id;
            if ($activities->has($key)) {
                continue;
            }

            $activities->put($key, $this->formatActivityFromPurchase($purchase));
        }

        return $activities
            ->sortByDesc('sort_at')
            ->take(10)
            ->values()
            ->map(fn ($item) => collect($item)->except(['sort_at', 'key'])->all())
            ->all();
    }

    private function formatActivityFromNotification(Notification $notification): array
    {
        $data = $notification->data ?? [];

        $type = match ($notification->type) {
            'sale_success'    => 'sale_success',
            'new_follower'    => 'new_follower',
            'sketchbook_like' => 'sketchbook_like',
            'live_start'      => 'live_start',
            default           => 'system_alert',
        };

        [$title, $subtitle] = match ($notification->type) {
            'sale_success' => [
                'New Sale',
                ($data['buyer_name'] ?? 'Someone') . ' bought "' . ($data['sketchbook_title'] ?? 'Sketchbook') . '"'
                    . (isset($data['license_type']) ? ' · ' . ucfirst($data['license_type']) : '')
                    . (isset($data['amount']) ? ' · ' . Currency::format((float) $data['amount']) : ''),
            ],
            'new_follower' => [
                'New Follower',
                ($data['follower_name'] ?? $data['from_user'] ?? 'Someone') . ' followed you',
            ],
            'sketchbook_like' => [
                'New Like',
                ($data['liker_name'] ?? 'Someone') . ' liked ' . ($data['sketchbook_title'] ?? 'your sketchbook'),
            ],
            default => [
                'Notification',
                $data['message'] ?? 'You have a new notification',
            ],
        };

        return [
            'key'      => 'sale_success:' . ($data['purchase_id'] ?? $notification->id),
            'type'     => $type,
            'title'    => $title,
            'subtitle' => $subtitle,
            'time'     => $notification->created_at?->diffForHumans() ?? '',
            'read'     => !is_null($notification->read_at),
            'sort_at'  => $notification->created_at?->timestamp ?? 0,
        ];
    }

    private function formatActivityFromPurchase(Purchase $purchase): array
    {
        $buyerName = $purchase->buyer?->display_name ?? $purchase->buyer?->username ?? 'Someone';
        $title = $purchase->sketchbook?->title ?? 'Sketchbook';

        return [
            'key'      => 'sale_success:' . $purchase->id,
            'type'     => 'sale_success',
            'title'    => 'New Sale',
            'subtitle' => $buyerName . ' bought "' . $title . '" · '
                . ucfirst($purchase->license_type) . ' · '
                . Currency::format((float) $purchase->amount_paid),
            'time'     => $purchase->created_at?->diffForHumans() ?? '',
            'read'     => true,
            'sort_at'  => $purchase->created_at?->timestamp ?? 0,
        ];
    }

    // ── STORAGE ───────────────────────────────────────────────────────────────

    private function getStorage($user): array
    {
        // storage_used_mb and storage_limit_mb are on the users table
        $usedMb  = $user->storage_used_mb  ?? 0;
        $limitMb = $user->storage_limit_mb ?? 500;

        return [
            'used'    => round($usedMb / 1024, 2),   // MB → GB
            'limit'   => round($limitMb / 1024, 2),  // MB → GB
            'used_mb' => $usedMb,
            'limit_mb'=> $limitMb,
            'percent' => $limitMb > 0 ? round(($usedMb / $limitMb) * 100) : 0,
        ];
    }

    // ── MONTHLY SALES CHART ───────────────────────────────────────────────────

    private function getMonthlySalesChart($user): array
    {
        // Get completed sales grouped by month for the current year
        $salesByMonth = Purchase::where('artist_id', $user->id)
            ->where('status', 'completed')
            ->whereYear('created_at', now()->year)
            ->selectRaw('MONTH(created_at) as month, SUM(artist_share) as total')
            ->groupBy('month')
            ->orderBy('month')
            ->pluck('total', 'month') // [1 => 200.00, 3 => 450.00, ...]
            ->toArray();

        $months = [
            1  => 'Jan', 2  => 'Feb', 3  => 'Mrs',
            4  => 'Avr', 5  => 'May', 6  => 'Jun',
            7  => 'Jul', 8  => 'Aug', 9  => 'Sep',
            10 => 'Oct', 11 => 'Nov', 12 => 'Dec',
        ];

        // Build full 12-month array — months with no sales get 0
        $chart = [];
        foreach ($months as $num => $label) {
            $chart[] = [
                'month' => $label,
                'sales' => round($salesByMonth[$num] ?? 0, 2),
            ];
        }

        return $chart;
    }

    private function backfillMissingSaleNotifications($user): void
    {
        $fulfill = app(FulfillPurchase::class);

        Purchase::where('artist_id', $user->id)
            ->where('status', 'completed')
            ->latest()
            ->take(20)
            ->get()
            ->each(fn (Purchase $purchase) => $fulfill->ensureSaleNotification($purchase));
    }

    // ── HELPER ────────────────────────────────────────────────────────────────

    /**
     * Format a number for display: 15000 → "15k", 1500000 → "1.5M"
     */
    private function formatCount(int $count): string
    {
        if ($count >= 1_000_000) {
            return round($count / 1_000_000, 1) . 'M';
        }
        if ($count >= 1_000) {
            return round($count / 1_000, 1) . 'k';
        }
        return (string) $count;
    }
}