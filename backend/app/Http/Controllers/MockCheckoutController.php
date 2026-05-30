<?php

namespace App\Http\Controllers;

use App\Models\Sketchbook;
use App\Models\User;
use App\Services\Marketplace\FulfillPurchase;
use App\Support\PlanConfig;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MockCheckoutController extends Controller
{
    /**
     * Dev-only mock marketplace checkout — fulfills purchase and redirects to success page.
     */
    public function marketplaceSuccess(Request $request, FulfillPurchase $fulfillPurchase)
    {
        if (!app()->environment('local', 'testing')) {
            abort(404);
        }

        $request->validate([
            'sketchbook_id' => 'required|integer|exists:sketchbooks,id',
            'license_type'  => 'required|in:personal,commercial',
            'buyer_id'      => 'required|integer|exists:users,id',
        ]);

        $sketchbook = Sketchbook::with('user')->findOrFail($request->sketchbook_id);
        $buyer = User::findOrFail($request->buyer_id);

        if ($sketchbook->user_id === $buyer->id) {
            abort(422, 'Cannot purchase your own sketchbook.');
        }

        if (!$sketchbook->is_for_sale || $sketchbook->visibility !== 'public' || $sketchbook->is_archived) {
            abort(422, 'This sketchbook is not available for purchase.');
        }

        $price = $request->license_type === 'commercial'
            ? $sketchbook->price_commercial
            : $sketchbook->price_personal;

        if (!$price) {
            abort(422, 'License type not available.');
        }

        $sessionId = 'mock_' . Str::random(24);

        $purchase = $fulfillPurchase->fulfill([
            'buyer_id'          => $buyer->id,
            'sketchbook_id'     => $sketchbook->id,
            'artist_id'         => $sketchbook->user_id,
            'license_type'      => $request->license_type,
            'price'             => (float) $price,
            'stripe_payment_id' => 'mock_pi_' . Str::random(16),
            'stripe_session_id' => $sessionId,
        ]);

        $frontend = rtrim(config('app.frontend_url'), '/');

        return redirect("{$frontend}/marketplace/purchase/success?session_id={$sessionId}&token={$purchase->download_token}");
    }

    /**
     * Dev-only mock Pro subscription upgrade.
     */
    public function proSuccess(Request $request)
    {
        if (!app()->environment('local', 'testing')) {
            abort(404);
        }

        $request->validate([
            'user_id' => 'required|integer|exists:users,id',
        ]);

        $user = User::findOrFail($request->user_id);
        PlanConfig::applyProPlan($user);

        $frontend = rtrim(config('app.frontend_url'), '/');

        return redirect("{$frontend}/artist/pro?success=true");
    }
}
