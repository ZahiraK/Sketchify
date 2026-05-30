<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use App\Models\Payout;
use App\Models\User;
use Illuminate\Http\Request;

class PayoutController extends Controller
{
    /**
     * POST /api/artist/payouts/request
     * Artist requests withdrawal of current wallet balance.
     */
    public function request(Request $request)
    {
        $user = $request->user()->fresh();

        if ((float) $user->balance <= 0) {
            return response()->json([
                'message' => 'Your wallet balance is empty.',
            ], 422);
        }

        if (!$user->payout_email) {
            return response()->json([
                'message' => 'Add a payout email in Settings → Account before requesting a withdrawal.',
            ], 422);
        }

        $hasPending = Payout::where('artist_id', $user->id)
            ->whereIn('status', ['requested', 'approved'])
            ->exists();

        if ($hasPending) {
            return response()->json([
                'message' => 'You already have a payout request in progress.',
            ], 422);
        }

        $payout = Payout::create([
            'artist_id'    => $user->id,
            'amount'       => $user->balance,
            'status'       => 'requested',
            'payout_email' => $user->payout_email,
            'method'       => $user->stripe_account_id ? 'stripe' : 'manual',
        ]);

        $admins = User::where('is_admin', true)->get();
        foreach ($admins as $admin) {
            Notification::create([
                'user_id' => $admin->id,
                'type'    => 'payout_request',
                'data'    => [
                    'payout_id'    => $payout->id,
                    'artist_id'    => $user->id,
                    'artist_name'  => $user->display_name ?? $user->username,
                    'username'     => $user->username,
                    'balance'      => number_format((float) $user->balance, 2),
                    'payout_email' => $user->payout_email,
                    'message'      => "@{$user->username} requested a payout",
                ],
            ]);
        }

        $this->flushAdminDashboardCache();

        return response()->json([
            'message' => 'Payout request submitted. Our team typically processes withdrawals within 7 business days.',
            'balance' => number_format((float) $user->balance, 2),
            'payout_id' => $payout->id,
        ]);
    }

    private function flushAdminDashboardCache(): void
    {
        \Illuminate\Support\Facades\Cache::forget('admin:dashboard:stats');
    }
}
