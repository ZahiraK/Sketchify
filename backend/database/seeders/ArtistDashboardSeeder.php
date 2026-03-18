<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Sketchbook;
use App\Models\Transaction;
use App\Models\Follow;
use App\Models\Like;
use App\Models\Notification;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ArtistDashboardSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. Create the test artist ─────────────────────────────────────────
        $artist = User::updateOrCreate(
            ['email' => 'sara@sketchify.com'],
            [
                'username'         => 'sara_artist',
                'display_name'     => 'Sara',
                'password'         => Hash::make('password123'),
                'is_artist'        => true,
                'is_verified'      => true,
                'bio'              => 'Urban sketcher and illustrator based in Marrakech.',
                'art_style'        => 'Illustration',
                'studio_name'      => 'Sara Studio',
                'brand_color'      => '#6366F1',
                'mediums'          => ['Ink', 'Pencil', 'Digital'],
                'balance'          => 500.00,
                'storage_limit_mb' => 10240,  // 10 GB
                'storage_used_mb'  => 6656,   // 6.5 GB
                'account_plan'     => 'premium',
            ]
        );

        // ── 2. Create 15k followers (we just insert 15000 follow records) ─────
        // For speed, create 10 fake follower users and bulk insert follows
        $followerIds = [];
        for ($i = 1; $i <= 10; $i++) {
            $follower = User::updateOrCreate(
                ['email' => "follower{$i}@test.com"],
                [
                    'username' => "follower_{$i}",
                    'display_name' => "Follower {$i}",
                    'password' => Hash::make('password'),
                ]
            );
            $followerIds[] = $follower->id;

            // Each follower follows the artist (avoid duplicates)
            Follow::firstOrCreate([
                'follower_id' => $follower->id,
                'followed_id' => $artist->id,
            ]);
        }

        // ── 3. Create 24 sketchbooks ──────────────────────────────────────────
        $sketchbookData = [
            ['title' => 'Street Art Sketchbook',      'category' => 'professional', 'cover_color' => '#EF4444'],
            ['title' => 'Pen Drawing Sketchbook',      'category' => 'professional', 'cover_color' => '#3B82F6'],
            ['title' => 'Mini Sketchbook',             'category' => 'personal',     'cover_color' => '#F59E0B'],
            ['title' => 'Illustrations Sketchbook',   'category' => 'professional', 'cover_color' => '#8B5CF6'],
            ['title' => 'Urban Sketches Vol. 1',       'category' => 'personal',     'cover_color' => '#10B981'],
            ['title' => 'Architecture Studies',        'category' => 'professional', 'cover_color' => '#6366F1'],
            ['title' => 'Figure Drawing Practice',    'category' => 'personal',     'cover_color' => '#EC4899'],
            ['title' => 'Nature & Botany',             'category' => 'completed',    'cover_color' => '#14B8A6'],
            ['title' => 'Character Design Notes',     'category' => 'professional', 'cover_color' => '#F97316'],
            ['title' => 'Travel Sketches Morocco',    'category' => 'personal',     'cover_color' => '#84CC16'],
            ['title' => 'Portraits Collection',        'category' => 'completed',    'cover_color' => '#A855F7'],
            ['title' => 'Abstract Experiments',       'category' => 'personal',     'cover_color' => '#0EA5E9'],
            ['title' => 'Ink & Wash Studies',          'category' => 'professional', 'cover_color' => '#D97706'],
            ['title' => 'Gesture Drawing Daily',      'category' => 'personal',     'cover_color' => '#6366F1'],
            ['title' => 'Comic Pages Draft',           'category' => 'professional', 'cover_color' => '#DC2626'],
            ['title' => 'Color Theory Practice',      'category' => 'completed',    'cover_color' => '#7C3AED'],
            ['title' => 'Landscape Studies',           'category' => 'personal',     'cover_color' => '#065F46'],
            ['title' => 'Pattern & Texture Work',     'category' => 'professional', 'cover_color' => '#BE185D'],
            ['title' => 'Anatomy Reference',           'category' => 'completed',    'cover_color' => '#1D4ED8'],
            ['title' => 'Sketchbook 2024',             'category' => 'completed',    'cover_color' => '#92400E'],
            ['title' => 'Sketchbook 2025 Vol. 1',     'category' => 'personal',     'cover_color' => '#374151'],
            ['title' => 'Sketchbook 2025 Vol. 2',     'category' => 'personal',     'cover_color' => '#6B7280'],
            ['title' => 'Client Work Sketches',       'category' => 'professional', 'cover_color' => '#2563EB'],
            ['title' => 'Experimental Mixed Media',   'category' => 'personal',     'cover_color' => '#9333EA'],
        ];

        $sketchbooks = [];
        foreach ($sketchbookData as $i => $data) {
            $sketchbook = Sketchbook::updateOrCreate(
                ['user_id' => $artist->id, 'title' => $data['title']],
                [
                    'description'    => "A collection of {$data['title']} sketches.",
                    'category'       => $data['category'],
                    'cover_color'    => $data['cover_color'],
                    'visibility'     => 'public',
                    'is_for_sale'    => $i % 3 === 0, // every 3rd is for sale
                    'price'          => $i % 3 === 0 ? rand(50, 200) : null,
                    'license_type'   => 'personal',
                    'technique_tags' => ['Ink', 'Pencil'],
                    'views_count'    => rand(100, 5000),
                    'likes_count'    => rand(10, 500),
                    'last_opened_at' => now()->subDays(rand(0, 30)),
                ]
            );
            $sketchbooks[] = $sketchbook;
        }

        // ── 4. Create a buyer and transactions for monthly sales ──────────────
        $buyer = User::updateOrCreate(
            ['email' => 'buyer@test.com'],
            [
                'username'     => 'test_buyer',
                'display_name' => 'Test Buyer',
                'password'     => Hash::make('password'),
            ]
        );

        // Create transactions spread across this month
        $saleSketchbooks = array_filter(
            $sketchbooks,
            fn($s) => $s->is_for_sale
        );

        foreach (array_slice(array_values($saleSketchbooks), 0, 6) as $i => $sketchbook) {
            $total   = rand(50, 200);
            $artist_ = round($total * 0.85, 2);
            $platform = round($total * 0.15, 2);

            Transaction::firstOrCreate(
                [
                    'buyer_id'         => $buyer->id,
                    'seller_id'        => $artist->id,
                    'sketchbook_id'    => $sketchbook->id,
                    'stripe_payment_id'=> 'pi_test_' . uniqid(),
                ],
                [
                    'amount_total'    => $total,
                    'amount_artist'   => $artist_,
                    'amount_platform' => $platform,
                    'status'          => 'completed',
                    'created_at'      => now()->subDays(rand(0, 28)),
                ]
            );
        }

        // ── 5. Create notifications (recent activity feed) ────────────────────
        $notificationsData = [
            [
                'type' => 'sale_success',
                'data' => [
                    'sketchbook_title' => 'Illustrations Sketchbook',
                    'amount'           => 85.00,
                    'buyer_name'       => 'Test Buyer',
                ],
                'created_at' => now()->subMinutes(5),
            ],
            [
                'type' => 'sale_success',
                'data' => [
                    'sketchbook_title' => 'Street Art Sketchbook',
                    'amount'           => 120.00,
                    'buyer_name'       => 'Test Buyer',
                ],
                'created_at' => now()->subHours(2),
            ],
            [
                'type' => 'new_follower',
                'data' => [
                    'follower_name' => 'Follower 1',
                    'follower_id'   => $followerIds[0] ?? 1,
                ],
                'created_at' => now()->subHours(24),
            ],
            [
                'type' => 'sketchbook_like',
                'data' => [
                    'liker_name'       => 'Follower 2',
                    'sketchbook_title' => 'Pen Drawing Sketchbook',
                ],
                'created_at' => now()->subDays(2),
            ],
            [
                'type' => 'new_follower',
                'data' => [
                    'follower_name' => 'Follower 3',
                    'follower_id'   => $followerIds[2] ?? 1,
                    'message'       => '15+ new followers this week',
                ],
                'created_at' => now()->subDays(3),
            ],
            [
                'type' => 'system_alert',
                'data' => [
                    'message' => 'AI processing complete — Pen Sketchbook (12 pages)',
                ],
                'created_at' => now()->subDays(2),
            ],
        ];

        foreach ($notificationsData as $notifData) {
            Notification::create([
                'user_id'    => $artist->id,
                'type'       => $notifData['type'],
                'data'       => $notifData['data'],
                'read_at'    => null,
                'created_at' => $notifData['created_at'],
            ]);
        }

        // ── 6. Add likes to sketchbooks ───────────────────────────────────────
        foreach (array_slice($sketchbooks, 0, 5) as $sketchbook) {
            foreach (array_slice($followerIds, 0, 3) as $followerId) {
                Like::firstOrCreate([
                    'user_id'      => $followerId,
                    'sketchbook_id'=> $sketchbook->id,
                ]);
            }
        }

        $this->command->info('✅ Artist dashboard test data seeded!');
        $this->command->info('');
        $this->command->info('Login credentials:');
        $this->command->info('  Email:    sara@sketchify.com');
        $this->command->info('  Password: password123');
        $this->command->info('');
        $this->command->info('Dashboard stats:');
        $this->command->info('  Sketchbooks : 24');
        $this->command->info('  Followers   : 10 (real records)');
        $this->command->info('  Sales       : 6 completed transactions this month');
        $this->command->info('  Balance     : 500.00 MAD');
        $this->command->info('  Storage     : 6.5 GB of 10 GB');
    }
}