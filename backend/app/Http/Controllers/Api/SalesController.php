<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SalesController extends Controller
{
    /**
     * GET /api/artist/sales?year=2026
     * Returns KPIs + chart data + top sketchbooks.
     * Does NOT include transactions (those come from /sales/transactions).
     */
    public function index(Request $request)
    {
        $user = $request->user();
        $year = (int) $request->get('year', now()->year);

        return response()->json([
            'kpis'            => $this->getKpis($user),
            'chart'           => $this->getChartData($user, $year),
            'top_sketchbooks' => $this->getTopSketchbooks($user),
        ]);
    }

    /**
     * GET /api/artist/sales/transactions?year=2026&month=3&status=completed&per_page=10
     * Paginated transaction table with filters.
     */
    public function transactions(Request $request)
    {
        $user = $request->user();

        $query = Transaction::where('seller_id', $user->id)
            ->with([
                'sketchbook:id,title,cover_image_url,cover_color',
                'buyer:id,username,display_name,avatar_url',
            ])
            ->orderBy('created_at', 'desc');

        // Filters
        if ($request->filled('year')) {
            $query->whereYear('created_at', (int) $request->year);
        }
        if ($request->filled('month')) {
            $query->whereMonth('created_at', (int) $request->month);
        }
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $transactions = $query->paginate($request->get('per_page', 10));

        $transactions->getCollection()->transform(function ($t) {
            return [
                'id'              => $t->id,
                'created_at'      => $t->created_at->format('M d, Y'),
                'created_at_diff' => $t->created_at->diffForHumans(),
                'sketchbook'      => [
                    'id'    => $t->sketchbook?->id,
                    'title' => $t->sketchbook?->title ?? 'Deleted Sketchbook',
                    'cover' => [
                        'image' => $t->sketchbook?->cover_image_url,
                        'color' => $t->sketchbook?->cover_color ?? '#3B82F6',
                    ],
                ],
                'buyer'           => [
                    'name'   => $t->buyer?->display_name ?? $t->buyer?->username ?? 'Unknown',
                    'avatar' => $t->buyer?->avatar_url,
                ],
                'amount_total'    => number_format($t->amount_total, 2),
                'amount_artist'   => number_format($t->amount_artist, 2),
                'amount_platform' => number_format($t->amount_platform, 2),
                'status'          => $t->status,
            ];
        });

        return response()->json($transactions);
    }

    // ── KPIs ──────────────────────────────────────────────────────────────────
    private function getKpis($user): array
    {
        $base = fn() => Transaction::where('seller_id', $user->id)->where('status', 'completed');

        $totalRevenue      = $base()->sum('amount_artist');
        $totalTransactions = $base()->count();
        $totalCommission   = $base()->sum('amount_platform');

        $thisMonth = $base()
            ->whereMonth('created_at', now()->month)
            ->whereYear('created_at',  now()->year)
            ->sum('amount_artist');

        $lastMonth = $base()
            ->whereMonth('created_at', now()->subMonth()->month)
            ->whereYear('created_at',  now()->subMonth()->year)
            ->sum('amount_artist');

        $change = $lastMonth > 0
            ? round((($thisMonth - $lastMonth) / $lastMonth) * 100, 1)
            : ($thisMonth > 0 ? 100.0 : 0.0);

        return [
            'total_revenue'      => number_format($totalRevenue, 2),
            'this_month'         => number_format($thisMonth, 2),
            'last_month'         => number_format($lastMonth, 2),
            'month_change'       => $change,
            'total_transactions' => $totalTransactions,
            'total_commission'   => number_format($totalCommission, 2),
        ];
    }

    // ── Chart ─────────────────────────────────────────────────────────────────
    private function getChartData($user, int $year): array
    {
        $months = [
            1 => 'Jan', 2 => 'Feb',  3 => 'Mar', 4  => 'Apr',
            5 => 'May', 6 => 'Jun',  7 => 'Jul', 8  => 'Aug',
            9 => 'Sep', 10 => 'Oct', 11 => 'Nov', 12 => 'Dec',
        ];

        $fetch = fn(int $y) => Transaction::where('seller_id', $user->id)
            ->where('status', 'completed')
            ->whereYear('created_at', $y)
            ->selectRaw('MONTH(created_at) as month, ROUND(SUM(amount_artist), 2) as total')
            ->groupBy('month')
            ->pluck('total', 'month')
            ->toArray();

        $current  = $fetch($year);
        $previous = $fetch($year - 1);

        return [
            'data' => collect($months)->map(fn($label, $num) => [
                'month'         => $label,
                'current_year'  => (float) ($current[$num]  ?? 0),
                'previous_year' => (float) ($previous[$num] ?? 0),
            ])->values()->toArray(),
            'year'          => $year,
            'previous_year' => $year - 1,
        ];
    }

    // ── Top Sketchbooks ───────────────────────────────────────────────────────
    private function getTopSketchbooks($user): array
    {
        return Transaction::where('seller_id', $user->id)
            ->where('status', 'completed')
            ->select(
                'sketchbook_id',
                DB::raw('COUNT(*) as sales_count'),
                DB::raw('ROUND(SUM(amount_artist), 2) as revenue')
            )
            ->groupBy('sketchbook_id')
            ->orderByDesc('revenue')
            ->limit(5)
            ->with('sketchbook:id,title,cover_image_url,cover_color')
            ->get()
            ->map(fn($t, $i) => [
                'rank'          => $i + 1,
                'sketchbook_id' => $t->sketchbook_id,
                'title'         => $t->sketchbook?->title ?? 'Deleted',
                'cover'         => [
                    'image' => $t->sketchbook?->cover_image_url,
                    'color' => $t->sketchbook?->cover_color ?? '#3B82F6',
                ],
                'sales_count'   => $t->sales_count,
                'revenue'       => number_format($t->revenue, 2),
            ])
            ->toArray();
    }
}
