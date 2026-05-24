<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Sketchbook;
use App\Models\Transaction;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminDashboardSeeder extends Seeder
{
    public function run(): void
    {
        // ── 1. Admin user ─────────────────────────────────────────────────────
        User::updateOrCreate(
            ['email' => 'admin@sketchify.com'],
            [
                'username'     => 'admin',
                'display_name' => 'Admin',
                'password'     => Hash::make('admin123'),
                'is_admin'     => true,
                'is_artist'    => false,
                'is_verified'  => true,
                'avatar_url'   => 'https://i.pravatar.cc/150?u=admin',
            ]
        );
        $this->command->info('Admin: admin@sketchify.com / admin123');

        // ── 2. Artists with sketchbooks ───────────────────────────────────────
        $artists = [
            [
                'username'     => 'nada_elly',
                'display_name' => 'Nada-elly',
                'email'        => 'nada@sketchify.com',
                'avatar'       => 'https://i.pravatar.cc/150?u=nada',
                'art_style'    => 'Japandi',
                'sketchbooks'  => [
                    ['title' => 'Japandi Minimalism Vol.1',   'tags' => ['Pencil', 'Ink'],        'likes' => 10200, 'status' => 'pending',  'cover' => '#6366F1'],
                    ['title' => 'Japandi Minimalism Vol.2',   'tags' => ['Pencil'],               'likes' => 7400,  'status' => 'approved', 'cover' => '#8B5CF6'],
                    ['title' => 'Zen Garden Sketches',        'tags' => ['Ink', 'Watercolor'],    'likes' => 4800,  'status' => 'pending',  'cover' => '#A78BFA'],
                ],
            ],
            [
                'username'     => 'adam_draws',
                'display_name' => 'Draw with adam',
                'email'        => 'adam@sketchify.com',
                'avatar'       => 'https://i.pravatar.cc/150?u=adam',
                'art_style'    => 'Pencil Sketching',
                'sketchbooks'  => [
                    ['title' => 'Pencil Sketching Basics',    'tags' => ['Pencil'],               'likes' => 23100, 'status' => 'pending',  'cover' => '#3B82F6'],
                    ['title' => 'Urban Architecture Series',  'tags' => ['Pencil', 'Charcoal'],   'likes' => 11500, 'status' => 'approved', 'cover' => '#60A5FA'],
                    ['title' => 'Portrait Studies',           'tags' => ['Pencil'],               'likes' => 9200,  'status' => 'approved', 'cover' => '#93C5FD'],
                ],
            ],
            [
                'username'     => 'jeana_art',
                'display_name' => 'Jeana',
                'email'        => 'jeana@sketchify.com',
                'avatar'       => 'https://i.pravatar.cc/150?u=jeana',
                'art_style'    => 'Watercolor',
                'sketchbooks'  => [
                    ['title' => 'Water Color Sketch Vol.1',   'tags' => ['Watercolor'],           'likes' => 8300,  'status' => 'pending',  'cover' => '#10B981'],
                    ['title' => 'Botanical Illustrations',    'tags' => ['Watercolor', 'Ink'],    'likes' => 5600,  'status' => 'approved', 'cover' => '#34D399'],
                ],
            ],
            [
                'username'     => 'marco_art',
                'display_name' => 'Marco Visuals',
                'email'        => 'marco@sketchify.com',
                'avatar'       => 'https://i.pravatar.cc/150?u=marco',
                'art_style'    => 'Digital Art',
                'sketchbooks'  => [
                    ['title' => 'Digital Concepts 2026',      'tags' => ['Digital', 'Procreate'], 'likes' => 15700, 'status' => 'pending',  'cover' => '#F59E0B'],
                    ['title' => 'Character Design Pack',      'tags' => ['Digital'],              'likes' => 12400, 'status' => 'approved', 'cover' => '#FBBF24'],
                    ['title' => 'Sci-Fi Environments',        'tags' => ['Digital', 'Procreate'], 'likes' => 9800,  'status' => 'pending',  'cover' => '#FCD34D'],
                ],
            ],
            [
                'username'     => 'sofia_ink',
                'display_name' => 'Sofia Ink',
                'email'        => 'sofia@sketchify.com',
                'avatar'       => 'https://i.pravatar.cc/150?u=sofia',
                'art_style'    => 'Ink Drawing',
                'sketchbooks'  => [
                    ['title' => 'Ink & Brush Studies',        'tags' => ['Ink'],                  'likes' => 6100,  'status' => 'approved', 'cover' => '#EF4444'],
                    ['title' => 'Calligraphy Experiments',    'tags' => ['Ink', 'Calligraphy'],   'likes' => 3900,  'status' => 'pending',  'cover' => '#F87171'],
                ],
            ],
            [
                'username'     => 'lena_oil',
                'display_name' => 'Lena Oils',
                'email'        => 'lena@sketchify.com',
                'avatar'       => 'https://i.pravatar.cc/150?u=lena',
                'art_style'    => 'Oil Painting',
                'sketchbooks'  => [
                    ['title' => 'Oil Impressions Series',     'tags' => ['Oil', 'Acrylic'],       'likes' => 18200, 'status' => 'approved', 'cover' => '#8B5CF6'],
                    ['title' => 'Landscape Studies',          'tags' => ['Oil'],                  'likes' => 13600, 'status' => 'pending',  'cover' => '#7C3AED'],
                ],
            ],
        ];

        $artistUsers     = [];
        $allSketchbooks  = [];

        foreach ($artists as $data) {
            $user = User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'username'         => $data['username'],
                    'display_name'     => $data['display_name'],
                    'password'         => Hash::make('password123'),
                    'is_artist'        => true,
                    'is_verified'      => true,
                    'avatar_url'       => $data['avatar'],
                    'bio'              => 'Professional ' . $data['art_style'] . ' artist.',
                    'account_plan'     => 'premium',
                    'storage_limit_mb' => 10240,
                    'balance'          => rand(200, 3000),
                    'updated_at'       => now()->subDays(rand(0, 20)),
                ]
            );

            foreach ($data['sketchbooks'] as $sb) {
                $sketchbook = Sketchbook::updateOrCreate(
                    ['user_id' => $user->id, 'title' => $sb['title']],
                    [
                        'description'    => 'A beautiful collection of ' . $data['art_style'] . ' works.',
                        'cover_color'    => $sb['cover'],
                        'technique_tags' => $sb['tags'],
                        'category'       => ['in_progress', 'completed'][array_rand(['in_progress', 'completed'])],
                        'is_archived'    => false,
                        'is_for_sale'    => true,
                        'price'          => rand(50, 350),
                        'license_type'   => 'personal',
                        'visibility'     => 'public',
                        'likes_count'    => $sb['likes'],
                        'views_count'    => $sb['likes'] * rand(3, 8),
                        'review_status'  => $sb['status'],
                        'created_at'     => now()->subDays(rand(1, 60)),
                    ]
                );
                $allSketchbooks[] = $sketchbook;
            }

            $artistUsers[] = $user;
        }

        // ── 3. Regular users (buyers + padding active users) ──────────────────
        $buyerEmails = [
            'alice@test.com', 'bob@test.com', 'carol@test.com', 'dave@test.com',
            'emma@test.com',  'frank@test.com', 'grace@test.com', 'henry@test.com',
            'iris@test.com',  'jack@test.com',  'kate@test.com',  'liam@test.com',
            'mia@test.com',   'noah@test.com',  'olivia@test.com',
        ];

        $buyers = [];
        foreach ($buyerEmails as $i => $email) {
            $name  = explode('@', $email)[0];
            $buyer = User::updateOrCreate(
                ['email' => $email],
                [
                    'username'   => $name . '_user',
                    'display_name' => ucfirst($name),
                    'password'   => Hash::make('password'),
                    'is_artist'  => false,
                    'updated_at' => now()->subDays(rand(0, 25)),
                ]
            );
            $buyers[] = $buyer;
        }

        // Simulate a larger user base by updating updated_at on existing users
        // (active = updated within 30 days) — we already set that above.

        // ── 4. Transactions spread across 2026 ────────────────────────────────
        // Delete previous test transactions to avoid duplicates on re-seed
        $artistIds = collect($artistUsers)->pluck('id')->toArray();
        Transaction::whereIn('seller_id', $artistIds)->delete();

        $monthlyAmounts = [
            1  => [120, 85,  200, 150, 90],
            2  => [150, 200, 95,  175, 130],
            3  => [95,  175, 220, 130, 160],
            4  => [220, 130, 180, 90,  200],
            5  => [180, 90,  270, 350, 120, 95, 200, 160, 315, 250],
            6  => [75,  110, 85,  65,  140],
            7  => [85,  65,  195, 140, 100],
            8  => [195, 140, 100, 80,  230],
            9  => [100, 80,  230, 160, 90],
            10 => [230, 160, 245, 190, 175],
            11 => [245, 190, 175, 210, 120],
            12 => [175, 210, 150, 90,  200],
        ];

        $sbCount  = count($allSketchbooks);
        $buyCount = count($buyers);

        foreach ($monthlyAmounts as $month => $amounts) {
            foreach ($amounts as $idx => $amount) {
                $artist    = $artistUsers[$idx % count($artistUsers)];
                $sketchbook = $allSketchbooks[$idx % $sbCount];
                $buyer     = $buyers[$idx % $buyCount];

                Transaction::create([
                    'buyer_id'          => $buyer->id,
                    'seller_id'         => $artist->id,
                    'sketchbook_id'     => $sketchbook->id,
                    'stripe_payment_id' => 'pi_test_' . uniqid(),
                    'amount_total'      => $amount,
                    'amount_artist'     => round($amount * 0.85, 2),
                    'amount_platform'   => round($amount * 0.15, 2),
                    'status'            => 'completed',
                    'created_at'        => now()
                        ->setYear(2026)
                        ->setMonth($month)
                        ->setDay(rand(1, 28))
                        ->setHour(rand(8, 22)),
                ]);
            }
        }

        // A few pending / refunded to make status variety
        foreach (range(1, 5) as $i) {
            Transaction::create([
                'buyer_id'          => $buyers[$i % $buyCount]->id,
                'seller_id'         => $artistUsers[$i % count($artistUsers)]->id,
                'sketchbook_id'     => $allSketchbooks[$i % $sbCount]->id,
                'stripe_payment_id' => 'pi_test_' . uniqid(),
                'amount_total'      => rand(80, 300),
                'amount_artist'     => 0,
                'amount_platform'   => 0,
                'status'            => $i % 2 === 0 ? 'refunded' : 'pending',
                'created_at'        => now()->subDays(rand(1, 10)),
            ]);
        }

        // ── Summary ───────────────────────────────────────────────────────────
        $totalTx   = Transaction::where('status', 'completed')->count();
        $pendingSb = Sketchbook::where('review_status', 'pending')->count();
        $totalUsers = User::count();

        $this->command->info('');
        $this->command->info('✅  AdminDashboardSeeder done');
        $this->command->info("    Total users       : {$totalUsers}");
        $this->command->info("    Pending reviews   : {$pendingSb} sketchbooks");
        $this->command->info("    Completed sales   : {$totalTx} transactions");
        $this->command->info('');
        $this->command->info('Admin login  : admin@sketchify.com / admin123');
        $this->command->info('Artist login : nada@sketchify.com  / password123');
    }
}
