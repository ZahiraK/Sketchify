<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Sketchbook;
use App\Models\Transaction;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class SalesSeeder extends Seeder
{
    public function run(): void
    {
        // ── Get or create artist ──────────────────────────────────────────────
        $artist = User::where('email', 'sara@sketchify.com')->first();

        if (!$artist) {
            $artist = User::create([
                'username'         => 'sara_artist',
                'display_name'     => 'Sara',
                'email'            => 'sara@sketchify.com',
                'password'         => Hash::make('password123'),
                'is_artist'        => true,
                'is_verified'      => true,
                'balance'          => 500.00,
                'storage_limit_mb' => 10240,
                'storage_used_mb'  => 6656,
                'account_plan'     => 'premium',
            ]);
            $this->command->info('Created artist: sara@sketchify.com');
        }

        // ── Get or create buyer ───────────────────────────────────────────────
        $buyer = User::where('email', 'buyer@test.com')->first();

        if (!$buyer) {
            $buyer = User::create([
                'username'     => 'test_buyer',
                'display_name' => 'Test Buyer',
                'email'        => 'buyer@test.com',
                'password'     => Hash::make('password'),
            ]);
        }

        // ── Get or create sketchbooks ─────────────────────────────────────────
        // Grab any sketchbooks for this artist — don't require is_for_sale
        $sketchbooks = Sketchbook::where('user_id', $artist->id)->get();

        if ($sketchbooks->isEmpty()) {
            // Create some if none exist
            $titles = [
                'Street Art Sketchbook',
                'Pen Drawing Sketchbook',
                'Illustrations Sketchbook',
                'Mini Sketchbook',
                'Urban Sketches',
            ];
            foreach ($titles as $title) {
                Sketchbook::create([
                    'user_id'      => $artist->id,
                    'title'        => $title,
                    'visibility'   => 'public',
                    'is_for_sale'  => true,
                    'price'        => rand(80, 250),
                    'cover_color'  => ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'][array_rand(['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#3B82F6'])],
                    'category'     => ['personal', 'professional', 'completed'][array_rand(['personal', 'professional', 'completed'])],
                    'license_type' => 'personal',
                ]);
            }
            $sketchbooks = Sketchbook::where('user_id', $artist->id)->get();
            $this->command->info('Created 5 sketchbooks for Sara');
        }

        // ── Delete existing test transactions to avoid duplicates ─────────────
        Transaction::where('seller_id', $artist->id)->delete();

        // ── Create transactions spread across 2026 ────────────────────────────
        $data2026 = [
            ['month' => 1,  'amount' => 120], ['month' => 1,  'amount' => 85 ],
            ['month' => 2,  'amount' => 150], ['month' => 2,  'amount' => 200],
            ['month' => 3,  'amount' => 95 ], ['month' => 3,  'amount' => 175],
            ['month' => 4,  'amount' => 220], ['month' => 4,  'amount' => 130],
            ['month' => 5,  'amount' => 180], ['month' => 5,  'amount' => 90 ],
            ['month' => 6,  'amount' => 75 ], ['month' => 6,  'amount' => 110],
            ['month' => 7,  'amount' => 85 ], ['month' => 7,  'amount' => 65 ],
            ['month' => 8,  'amount' => 195], ['month' => 8,  'amount' => 140],
            ['month' => 9,  'amount' => 100], ['month' => 9,  'amount' => 80 ],
            ['month' => 10, 'amount' => 230], ['month' => 10, 'amount' => 160],
            ['month' => 11, 'amount' => 245], ['month' => 11, 'amount' => 190],
            ['month' => 12, 'amount' => 175], ['month' => 12, 'amount' => 210],
        ];

        // ── 2025 for previous year comparison ─────────────────────────────────
        $data2025 = [
            ['month' => 1,  'amount' => 90 ],
            ['month' => 3,  'amount' => 120],
            ['month' => 5,  'amount' => 80 ],
            ['month' => 6,  'amount' => 60 ],
            ['month' => 8,  'amount' => 150],
            ['month' => 10, 'amount' => 180],
            ['month' => 12, 'amount' => 130],
        ];

        $count = $sketchbooks->count();

        foreach ($data2026 as $i => $t) {
            $this->createTransaction($artist, $buyer, $sketchbooks[$i % $count], $t['amount'], 2026, $t['month'], 'completed');
        }

        foreach ($data2025 as $i => $t) {
            $this->createTransaction($artist, $buyer, $sketchbooks[$i % $count], $t['amount'], 2025, $t['month'], 'completed');
        }

        // Add 1 refunded + 1 pending for status filter testing
        $this->createTransaction($artist, $buyer, $sketchbooks->first(), 150, 2026, now()->month, 'refunded');
        $this->createTransaction($artist, $buyer, $sketchbooks->last(),  200, 2026, now()->month, 'pending');

        $this->command->info('✅ Sales data seeded successfully!');
        $this->command->info('   24 completed transactions in 2026');
        $this->command->info('   7 transactions in 2025 for comparison');
        $this->command->info('   1 refunded + 1 pending for filter testing');
        $this->command->info('');
        $this->command->info('Login: sara@sketchify.com / password123');
    }

    private function createTransaction($artist, $buyer, $sketchbook, $amount, $year, $month, $status): void
    {
        Transaction::create([
            'buyer_id'          => $buyer->id,
            'seller_id'         => $artist->id,
            'sketchbook_id'     => $sketchbook->id,
            'stripe_payment_id' => 'pi_test_' . uniqid(),
            'amount_total'      => $amount,
            'amount_artist'     => round($amount * 0.85, 2),
            'amount_platform'   => round($amount * 0.15, 2),
            'status'            => $status,
            'created_at'        => now()
                ->setYear($year)
                ->setMonth($month)
                ->setDay(rand(1, 20))
                ->setHour(rand(9, 18)),
        ]);
    }
}
