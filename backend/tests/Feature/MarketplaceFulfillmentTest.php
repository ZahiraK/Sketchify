<?php

namespace Tests\Feature;

use App\Models\Page;
use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\User;
use App\Services\Marketplace\FulfillPurchase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MarketplaceFulfillmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_fulfill_purchase_is_idempotent_and_records_sale(): void
    {
        $artist = User::factory()->create(['account_plan' => 'free']);
        $buyer = User::factory()->create();
        $sketchbook = Sketchbook::create([
            'user_id'        => $artist->id,
            'title'          => 'Test Book',
            'visibility'     => 'public',
            'is_for_sale'    => true,
            'price_personal' => 25.00,
            'is_archived'    => false,
        ]);

        $service = app(FulfillPurchase::class);

        $payload = [
            'buyer_id'          => $buyer->id,
            'sketchbook_id'     => $sketchbook->id,
            'artist_id'         => $artist->id,
            'license_type'      => 'personal',
            'price'             => 25.00,
            'stripe_session_id' => 'sess_test_123',
        ];

        $first = $service->fulfill($payload);
        $second = $service->fulfill($payload);

        $this->assertSame($first->id, $second->id);
        $this->assertDatabaseCount('purchases', 1);
        $this->assertEquals('completed', $first->status);
        $this->assertEquals(20, $first->platform_fee_pct);
        $this->assertEquals(20.00, (float) $first->artist_share);
    }

    public function test_public_profile_reader_returns_all_pages_without_paywall(): void
    {
        $artist = User::factory()->create(['username' => 'artist1']);
        $sketchbook = Sketchbook::create([
            'user_id'        => $artist->id,
            'title'          => 'Listed Book',
            'visibility'     => 'public',
            'is_for_sale'    => true,
            'price_personal' => 30.00,
            'is_archived'    => false,
        ]);

        for ($i = 0; $i < 6; $i++) {
            Page::create([
                'sketchbook_id'       => $sketchbook->id,
                'order_index'         => $i,
                'is_visible'          => true,
                'image_url_original'  => "/storage/pages/test{$i}.jpg",
                'image_url_thumbnail' => "/storage/pages/test{$i}_thumb.jpg",
                'ai_status'           => 'completed',
            ]);
        }

        $response = $this->getJson("/api/profile/{$artist->username}/sketchbooks/{$sketchbook->id}");

        $response->assertOk()
            ->assertJsonPath('is_paywalled', false)
            ->assertJsonCount(6, 'pages');
    }

    public function test_checkout_rejects_self_purchase_and_duplicate_license(): void
    {
        $artist = User::factory()->create();
        $sketchbook = Sketchbook::create([
            'user_id'        => $artist->id,
            'title'          => 'Sell Me',
            'visibility'     => 'public',
            'is_for_sale'    => true,
            'price_personal' => 15.00,
            'is_archived'    => false,
        ]);

        Sanctum::actingAs($artist);

        $this->postJson('/api/marketplace/checkout', [
            'sketchbook_id' => $sketchbook->id,
            'license_type'  => 'personal',
        ])->assertStatus(422);

        $buyer = User::factory()->create();
        Sanctum::actingAs($buyer);

        Purchase::create([
            'buyer_id'         => $buyer->id,
            'sketchbook_id'    => $sketchbook->id,
            'artist_id'        => $artist->id,
            'license_type'     => 'personal',
            'amount_paid'      => 15,
            'currency'         => 'mad',
            'platform_fee_pct' => 20,
            'artist_share'     => 12,
            'status'           => 'completed',
            'download_token'   => 'existing-token',
            'token_expires_at' => now()->addDay(),
        ]);

        $this->postJson('/api/marketplace/checkout', [
            'sketchbook_id' => $sketchbook->id,
            'license_type'  => 'personal',
        ])->assertStatus(409);
    }

    public function test_mock_checkout_route_fulfills_purchase_in_testing(): void
    {
        $artist = User::factory()->create();
        $buyer = User::factory()->create();
        $sketchbook = Sketchbook::create([
            'user_id'        => $artist->id,
            'title'          => 'Mock Book',
            'visibility'     => 'public',
            'is_for_sale'    => true,
            'price_personal' => 10.00,
            'is_archived'    => false,
        ]);

        $response = $this->get('/mock/marketplace/success?' . http_build_query([
            'sketchbook_id' => $sketchbook->id,
            'license_type'  => 'personal',
            'buyer_id'      => $buyer->id,
        ]));

        $response->assertRedirect();
        $this->assertDatabaseHas('purchases', [
            'buyer_id'      => $buyer->id,
            'sketchbook_id' => $sketchbook->id,
            'license_type'  => 'personal',
            'status'        => 'completed',
        ]);
    }
}
