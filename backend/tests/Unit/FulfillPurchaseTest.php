<?php

namespace Tests\Unit;

use App\Models\User;
use App\Services\Marketplace\FulfillPurchase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FulfillPurchaseTest extends TestCase
{
    use RefreshDatabase;

    public function test_pro_artists_get_lower_platform_fee(): void
    {
        $pro = new User(['account_plan' => 'premium']);
        $free = new User(['account_plan' => 'free']);

        $this->assertSame(15, FulfillPurchase::feePctFor($pro));
        $this->assertSame(20, FulfillPurchase::feePctFor($free));
    }
}
