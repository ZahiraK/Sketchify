<?php

namespace App\Support;

use App\Models\User;

class PlanConfig
{
    public static function currency(): string
    {
        return (string) config('sketchify.currency', 'USD');
    }

    /** @return array<string, mixed> */
    public static function free(): array
    {
        return config('sketchify.plans.free', []);
    }

    /** @return array<string, mixed> */
    public static function pro(): array
    {
        return config('sketchify.plans.pro', []);
    }

    public static function feePctFor(User $user): int
    {
        $freeDefault = (int) (self::free()['platform_fee_pct'] ?? 20);
        $proDefault  = (int) (self::pro()['platform_fee_pct'] ?? 15);

        return $user->isPro()
            ? PlatformSettings::int('commission_pro', $proDefault)
            : PlatformSettings::int('commission_free', $freeDefault);
    }

    public static function listingLimitFor(User $user): ?int
    {
        $plan = $user->isPro() ? self::pro() : self::free();
        $limit = $plan['marketplace_listing_limit'] ?? null;

        return $limit === null ? null : (int) $limit;
    }

    public static function storageLimitMbFor(User $user): int
    {
        $plan = $user->isPro() ? self::pro() : self::free();

        return (int) ($plan['storage_limit_mb'] ?? 500);
    }

    public static function applyProPlan(User $user): void
    {
        $pro = self::pro();

        $user->update([
            'account_plan'     => $pro['account_plan'],
            'storage_limit_mb' => $pro['storage_limit_mb'],
        ]);
    }

    public static function applyFreePlan(User $user): void
    {
        $free = self::free();

        $user->update([
            'account_plan'     => $free['account_plan'],
            'storage_limit_mb' => $free['storage_limit_mb'],
        ]);
    }

    /** Public pricing payload for landing + upgrade screens. */
    public static function publicPayload(): array
    {
        $free = self::free();
        $pro = self::pro();

        $monthlyPrice = (float) $pro['monthly_price'];
        $yearlyPrice = (float) $pro['yearly_price'];
        $monthlyFullYear = $monthlyPrice * 12;
        $yearlySavingsPct = $monthlyFullYear > 0
            ? (int) round((1 - ($yearlyPrice / $monthlyFullYear)) * 100)
            : 0;

        return [
            'currency' => self::currency(),
            'plans'    => [
                [
                    'id'                        => $free['id'],
                    'account_plan'              => $free['account_plan'],
                    'label'                     => $free['label'],
                    'monthly_price'             => (float) $free['monthly_price'],
                    'yearly_price'              => (float) $free['yearly_price'],
                    'storage_limit_mb'          => (int) $free['storage_limit_mb'],
                    'marketplace_listing_limit' => $free['marketplace_listing_limit'],
                    'platform_fee_pct'          => (int) $free['platform_fee_pct'],
                ],
                [
                    'id'                        => $pro['id'],
                    'account_plan'              => $pro['account_plan'],
                    'label'                     => $pro['label'],
                    'monthly_price'             => $monthlyPrice,
                    'yearly_price'              => $yearlyPrice,
                    'yearly_monthly_equivalent' => round($yearlyPrice / 12, 2),
                    'yearly_savings_pct'        => $yearlySavingsPct,
                    'storage_limit_mb'          => (int) $pro['storage_limit_mb'],
                    'marketplace_listing_limit' => $pro['marketplace_listing_limit'],
                    'platform_fee_pct'          => (int) $pro['platform_fee_pct'],
                ],
            ],
        ];
    }
}
