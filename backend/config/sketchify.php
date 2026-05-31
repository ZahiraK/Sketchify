<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Sketchify platform plans (single source of truth)
    |--------------------------------------------------------------------------
    |
    | Pro plan pricing (USD): ~$9.99/mo or $99/yr (~17% off vs monthly).
    |
    */

    'currency' => 'USD',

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
            'monthly_price'    => 9.99,
            'yearly_price'     => 99,
            'storage_limit_mb' => 10240,
            'marketplace_listing_limit' => null,
            'platform_fee_pct' => 15,
        ],
    ],

];
