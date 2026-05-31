<?php

namespace App\Services\Marketplace;

use App\Jobs\GenerateDownloadJob;
use App\Models\Notification;
use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\User;
use App\Support\PlanConfig;
use App\Support\Currency;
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
                $this->ensureSaleNotification($existing);

                return $existing;
            }
        }

        $existing = Purchase::where('buyer_id', $data['buyer_id'])
            ->where('sketchbook_id', $data['sketchbook_id'])
            ->where('license_type', $data['license_type'])
            ->where('status', 'completed')
            ->first();

        if ($existing) {
            $this->ensureSaleNotification($existing);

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
            'currency'          => Currency::stripeCode(),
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

        $this->ensureSaleNotification($purchase);

        GenerateDownloadJob::dispatchSync($purchase);

        return $purchase;
    }

    /** Create a dashboard notification for the artist when a sale completes. */
    public function ensureSaleNotification(Purchase $purchase): void
    {
        $purchase->loadMissing(['sketchbook', 'buyer', 'artist']);

        $alreadyNotified = Notification::where('user_id', $purchase->artist_id)
            ->where('type', 'sale_success')
            ->where('data->purchase_id', $purchase->id)
            ->exists();

        if ($alreadyNotified) {
            return;
        }

        Notification::create([
            'user_id' => $purchase->artist_id,
            'type'    => 'sale_success',
            'data'    => [
                'purchase_id'      => $purchase->id,
                'sketchbook_id'    => $purchase->sketchbook_id,
                'sketchbook_title' => $purchase->sketchbook?->title ?? 'Sketchbook',
                'buyer_name'       => $purchase->buyer?->display_name
                    ?? $purchase->buyer?->username
                    ?? 'A buyer',
                'amount'           => (float) $purchase->amount_paid,
                'license_type'     => $purchase->license_type,
                'artist_share'     => (float) $purchase->artist_share,
            ],
        ]);
    }

    public static function feePctFor(User $artist): int
    {
        return PlanConfig::feePctFor($artist);
    }
}
