<?php

namespace App\Services\Marketplace;

use App\Jobs\GenerateDownloadJob;
use App\Models\Notification;
use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\User;
use Illuminate\Support\Str;

class FulfillPurchase
{
    /**
     * Idempotently create a completed purchase and trigger fulfillment side effects.
     *
     * @param  array{
     *   buyer_id: int,
     *   sketchbook_id: int,
     *   artist_id: int,
     *   license_type: string,
     *   price: float,
     *   stripe_payment_id?: string|null,
     *   stripe_session_id?: string|null,
     * }  $data
     */
    public function fulfill(array $data): Purchase
    {
        if (!empty($data['stripe_session_id'])) {
            $existing = Purchase::where('stripe_session_id', $data['stripe_session_id'])->first();
            if ($existing) {
                return $existing;
            }
        }

        $existing = Purchase::where('buyer_id', $data['buyer_id'])
            ->where('sketchbook_id', $data['sketchbook_id'])
            ->where('license_type', $data['license_type'])
            ->where('status', 'completed')
            ->first();

        if ($existing) {
            return $existing;
        }

        $artist = User::findOrFail($data['artist_id']);
        $feePct = self::feePctFor($artist);
        $price = (float) $data['price'];
        $artistShare = round($price * (1 - $feePct / 100), 2);

        $purchase = Purchase::create([
            'buyer_id'          => $data['buyer_id'],
            'sketchbook_id'     => $data['sketchbook_id'],
            'artist_id'         => $data['artist_id'],
            'license_type'      => $data['license_type'],
            'amount_paid'       => $price,
            'currency'          => 'mad',
            'platform_fee_pct'  => $feePct,
            'artist_share'      => $artistShare,
            'stripe_payment_id' => $data['stripe_payment_id'] ?? null,
            'stripe_session_id' => $data['stripe_session_id'] ?? null,
            'download_token'    => Str::random(64),
            'token_expires_at'  => now()->addHours(72),
            'status'            => 'completed',
        ]);

        Sketchbook::where('id', $data['sketchbook_id'])->increment('total_sales');

        $artist->increment('balance', $artistShare);

        Notification::create([
            'user_id' => $artist->id,
            'type'    => 'sale_success',
            'data'    => [
                'sketchbook_id'    => $data['sketchbook_id'],
                'sketchbook_title' => Sketchbook::find($data['sketchbook_id'])?->title ?? 'Sketchbook',
                'buyer_name'       => User::find($data['buyer_id'])?->display_name
                    ?? User::find($data['buyer_id'])?->username
                    ?? 'A buyer',
                'amount'           => $price,
                'license_type'     => $data['license_type'],
                'artist_share'     => $artistShare,
            ],
        ]);

        // Notify admins about the new sale
        foreach (User::where('is_admin', true)->get() as $admin) {
            Notification::create([
                'user_id' => $admin->id,
                'type'    => 'new_sale',
                'data'    => [
                    'message' => "Purchase · {$price} MAD ({$data['license_type']})",
                    'sub'     => (Sketchbook::find($data['sketchbook_id'])?->title ?? 'Sketchbook') . ' · @' . (User::find($data['buyer_id'])?->username ?? 'User'),
                    'avatar'  => User::find($data['buyer_id'])?->avatar_url,
                    'link_id' => null,
                ],
            ]);
        }

        GenerateDownloadJob::dispatch($purchase);

        return $purchase;
    }

    public static function feePctFor(User $artist): int
    {
        $key = $artist->isPro() ? 'commission_pro' : 'commission_free';
        return (int) \App\Models\Setting::getValue($key, $artist->isPro() ? 15 : 20);
    }
}
