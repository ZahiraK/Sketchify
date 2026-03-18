<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Sketchbook;
use App\Models\Transaction;
use App\Models\Notification;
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
        $monthlySales = Transaction::where('seller_id', $user->id)
            ->where('status', 'completed')
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at', now()->year)
            ->sum('amount_artist');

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
        // Pull the 10 most recent notifications for this artist
        $notifications = Notification::where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get();

        return $notifications->map(function ($notification) {
            $data = $notification->data; // already cast to array in model

            // Map notification type to the activity type the frontend expects
            $type = match ($notification->type) {
                'sale_success'    => 'sale_success',
                'new_follower'    => 'new_follower',
                'sketchbook_like' => 'sketchbook_update',
                'live_start'      => 'sketchbook_update',
                default           => 'sketchbook_update',
            };

            // Build a human-readable subtitle from the notification data
            $subtitle = match ($notification->type) {
                'sale_success' => $data['sketchbook_title'] ?? 'Sketchbook',
                'new_follower' => ($data['follower_name'] ?? 'Someone') . ' followed you',
                'sketchbook_like' => ($data['liker_name'] ?? 'Someone') . ' liked ' . ($data['sketchbook_title'] ?? 'your sketchbook'),
                default        => $data['message'] ?? '',
            };

            return [
                'type'     => $type,
                'subtitle' => $subtitle,
                'time'     => $notification->created_at->diffForHumans(),
                'read'     => !is_null($notification->read_at),
            ];
        })->toArray();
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
        $salesByMonth = Transaction::where('seller_id', $user->id)
            ->where('status', 'completed')
            ->whereYear('created_at', now()->year)
            ->selectRaw('MONTH(created_at) as month, SUM(amount_artist) as total')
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