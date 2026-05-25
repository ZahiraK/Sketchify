<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Sketchify platform plans (single source of truth)
    |--------------------------------------------------------------------------
    |
    | Currency is MAD — matches marketplace checkout. Only two tiers are
    | enforced in the app: free (Studio Basic) and pro (account_plan=premium).
    |
    */

    'currency' => 'MAD',

    'plans' => [
        'free' => [
            'id'               => 'basic',
            'account_plan'     => 'free',
            'label'            => 'Studio Basic',
            'monthly_price'    => 0,
            'yearly_price'     => 0,
            'storage_limit_mb' => 500,
            'marketplace_listing_limit' => 2,
            'platform_fee_pct' => 20,
        ],
        'pro' => [
            'id'               => 'pro',
            'account_plan'     => 'premium',
            'label'            => 'Sketchify Pro',
            'monthly_price'    => 99,
            'yearly_price'     => 990,
            'storage_limit_mb' => 10240,
            'marketplace_listing_limit' => null,
            'platform_fee_pct' => 15,
        ],
    ],

];
