<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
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

        $admins = User::where('is_admin', true)->get();
        foreach ($admins as $admin) {
            Notification::create([
                'user_id' => $admin->id,
                'type'    => 'payout_request',
                'data'    => [
                    'artist_id'    => $user->id,
                    'artist_name'  => $user->display_name ?? $user->username,
                    'username'     => $user->username,
                    'balance'      => number_format((float) $user->balance, 2),
                    'payout_email' => $user->payout_email,
                ],
            ]);
        }

        return response()->json([
            'message' => 'Payout request submitted. Our team typically processes withdrawals within 7 business days.',
            'balance' => number_format((float) $user->balance, 2),
        ]);
    }
}
