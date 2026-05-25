<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Support\PlanConfig;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ProController extends Controller
{
    public function plans()
    {
        return response()->json(PlanConfig::publicPayload());
    }

    public function subscribe(Request $request)
    {
        $request->validate(['interval' => 'required|in:monthly,yearly']);

        $user = $request->user();

        $stripeKey = config('services.stripe.secret');

        if (!$stripeKey || str_starts_with($stripeKey, 'sk_your') || !class_exists(\Stripe\Stripe::class)) {
            return response()->json([
                'checkout_url' => route('pro.mock-success', ['user_id' => $user->id]),
            ]);
        }

        \Stripe\Stripe::setApiKey($stripeKey);

        $priceId = $request->interval === 'yearly'
            ? config('services.stripe.price_pro_yearly')
            : config('services.stripe.price_pro_monthly');

        if (!$priceId) {
            return response()->json(['message' => 'Stripe prices not configured.'], 500);
        }

        $session = \Stripe\Checkout\Session::create([
            'payment_method_types' => ['card'],
            'mode'                 => 'subscription',
            'line_items'           => [[
                'price'    => $priceId,
                'quantity' => 1,
            ]],
            'customer_email' => $user->email,
            'metadata'       => [
                'user_id' => $user->id,
            ],
            'success_url' => config('app.frontend_url') . '/artist/pro?success=true',
            'cancel_url'  => config('app.frontend_url') . '/artist/pro',
        ]);

        return response()->json(['checkout_url' => $session->url]);
    }

    public function portal(Request $request)
    {
        $user = $request->user();

        if (!$user->stripe_customer_id) {
            return response()->json(['message' => 'No active subscription found.'], 404);
        }

        $stripeKey = config('services.stripe.secret');

        if (!$stripeKey || str_starts_with($stripeKey, 'sk_your') || !class_exists(\Stripe\Stripe::class)) {
            return response()->json([
                'portal_url' => config('app.frontend_url') . '/artist/pro?mock_portal=true',
            ]);
        }

        \Stripe\Stripe::setApiKey($stripeKey);

        $session = \Stripe\BillingPortal\Session::create([
            'customer'   => $user->stripe_customer_id,
            'return_url' => config('app.frontend_url') . '/artist/pro',
        ]);

        return response()->json(['portal_url' => $session->url]);
    }
}
