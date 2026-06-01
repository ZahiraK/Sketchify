<?php

namespace Database\Seeders;

use App\Models\Follow;
use App\Models\Like;
use App\Models\Notification;
use App\Models\Page;
use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\SketchbookView;
use App\Models\User;
use Carbon\Carbon;
use Database\Seeders\Support\DemoMedia;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class SoutenanceSeeder extends Seeder
{
    private const MEDIA_PREFIX = 'demo/sketches/v4';

    private array $drawingPools = [];

    private array $poolCursors = [];

    public function run(): void
    {
        $manifest = require __DIR__ . '/data/soutenance.php';
        $this->drawingPools = $manifest['drawing_pools'];

        $this->command?->info('Seeding soutenance demo data (artists, pages, marketplace)…');

        $admin = User::updateOrCreate(
            ['email' => 'admin@sketchify.com'],
            [
                'username'     => 'admin',
                'display_name' => 'Admin',
                'password'     => Hash::make('admin123'),
                'is_admin'     => true,
                'is_artist'    => false,
                'is_verified'  => true,
                'avatar_url'   => DemoMedia::storeFromUrl(
                    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=85',
                    self::MEDIA_PREFIX . '/avatars/admin.jpg'
                ),
            ]
        );

        $presenter = User::updateOrCreate(
            ['username' => 'zahira'],
            [
                'email'        => 'zahira@sketchify.demo',
                'display_name' => 'Zahira K.',
                'password'     => Hash::make('password'),
                'is_artist'    => true,
                'is_verified'  => true,
                'is_admin'     => false,
                'location'     => 'Tangier, Morocco',
                'studio_name'  => 'Sketchify Studio',
                'brand_color'  => '#6366F1',
                'art_style'    => 'Digital Illustration',
                'mediums'      => ['Digital', 'Ink'],
                'bio'          => 'Lead developer & digital sketchbook artist — PFE Sketchify demo account.',
                'account_plan' => 'premium',
                'avatar_url'   => DemoMedia::storeFromUrl(
                    'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=85',
                    self::MEDIA_PREFIX . '/avatars/zahira.jpg'
                ),
            ]
        );

        $collector = User::updateOrCreate(
            ['email' => 'collector@sketchify.demo'],
            [
                'username'     => 'art_collector',
                'display_name' => 'Maya Chen',
                'password'     => Hash::make('password'),
                'is_artist'    => false,
                'is_verified'  => true,
                'avatar_url'   => DemoMedia::storeFromUrl(
                    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=85',
                    self::MEDIA_PREFIX . '/avatars/collector.jpg'
                ),
            ]
        );

        $artistUsers = [];
        $marketplaceBooks = [];

        foreach ($manifest['artists'] as $artistData) {
            $avatarPath = self::MEDIA_PREFIX . "/avatars/{$artistData['username']}.jpg";
            $user = User::updateOrCreate(
                ['email' => $artistData['email']],
                [
                    'username'         => $artistData['username'],
                    'display_name'     => $artistData['display_name'],
                    'password'         => Hash::make('password'),
                    'location'         => $artistData['location'],
                    'studio_name'      => $artistData['studio_name'],
                    'brand_color'      => $artistData['brand_color'],
                    'art_style'        => $artistData['art_style'],
                    'mediums'          => $artistData['mediums'],
                    'bio'              => $artistData['bio'],
                    'is_artist'        => true,
                    'is_verified'      => true,
                    'account_plan'     => $artistData['account_plan'] === 'premium' ? 'premium' : 'free',
                    'storage_limit_mb' => $artistData['account_plan'] === 'premium' ? 10240 : 500,
                    'balance'          => rand(120, 2400),
                    'avatar_url'       => DemoMedia::storeFromUrl($artistData['avatar'], $avatarPath),
                ]
            );

            $artistUsers[] = $user;

            foreach ($artistData['sketchbooks'] as $bookIndex => $bookData) {
                $forSale = (bool) ($bookData['marketplace'] ?? false);
                $sketchbook = Sketchbook::updateOrCreate(
                    [
                        'user_id' => $user->id,
                        'title'   => $bookData['title'],
                    ],
                    [
                        'description'             => $bookData['description'],
                        'cover_image_url'         => null,
                        'cover_color'             => $artistData['brand_color'],
                        'technique_tags'          => $bookData['tags'],
                        'category'                => 'completed',
                        'visibility'              => 'public',
                        'is_archived'             => false,
                        'allow_comments'          => true,
                        'review_status'           => 'approved',
                        'is_for_sale'             => $forSale,
                        'marketplace_pending'     => false,
                        'price_personal'          => $forSale ? ($bookData['price_personal'] ?? 14.99) : null,
                        'price_commercial'        => $forSale ? ($bookData['price_commercial'] ?? 39.99) : null,
                        'marketplace_description' => $forSale
                            ? 'High-resolution pages, personal & commercial licenses included in checkout.'
                            : null,
                        'is_marketplace_boosted'  => (bool) ($bookData['boosted'] ?? false),
                        'total_sales'             => $forSale ? rand(3, 48) : 0,
                        'likes_count'             => rand(24, 420),
                        'views_count'             => rand(180, 3200),
                        'created_at'              => Carbon::now()->subDays(rand(14, 120)),
                    ]
                );

                $this->seedPages(
                    $sketchbook,
                    $artistData['username'],
                    $bookIndex,
                    (int) $bookData['pages'],
                    $artistData['page_style'] ?? 'mixed'
                );
                $this->syncCoverFromFirstPage($sketchbook);

                if ($forSale) {
                    $marketplaceBooks[] = $sketchbook;
                }
            }

            $user->update([
                'marketplace_listings_count' => $user->sketchbooks()->where('is_for_sale', true)->count(),
            ]);
        }

        $this->seedPresenterSketchbook($presenter);
        $this->seedSocialGraph($presenter, $collector, $artistUsers);
        $this->seedPurchases($collector, $marketplaceBooks);
        $this->seedNotifications($presenter, $artistUsers);

        $this->call([
            LiveSessionSeeder::class,
            ConversationSeeder::class,
        ]);

        $this->printSummary($admin, $presenter, $collector, $artistUsers, $marketplaceBooks);
    }

    private function seedPages(
        Sketchbook $sketchbook,
        string $artistSlug,
        int $bookIndex,
        int $count,
        string $style
    ): void {
        $sketchbook->pages()->delete();

        for ($i = 0; $i < $count; $i++) {
            $assetFile = $this->nextPageImage($style);
            $ext = pathinfo($assetFile, PATHINFO_EXTENSION) ?: 'png';
            $stored = DemoMedia::fromAsset(
                $assetFile,
                self::MEDIA_PREFIX . "/pages/{$artistSlug}_{$bookIndex}_{$i}.{$ext}"
            );

            Page::create([
                'sketchbook_id'       => $sketchbook->id,
                'order_index'         => $i,
                'is_starred'          => $i === 0,
                'image_url_original'  => $stored,
                'image_url_processed' => $stored,
                'image_url_thumbnail' => $stored,
                'ai_status'           => 'completed',
                'is_preview_ready'    => true,
                'is_visible'          => true,
                'created_at'          => $sketchbook->created_at?->addMinutes($i) ?? now(),
            ]);
        }
    }

    private function seedPresenterSketchbook(User $presenter): void
    {
        $book = Sketchbook::updateOrCreate(
            ['user_id' => $presenter->id, 'title' => 'PFE Sketchbook — Live Demo'],
            [
                'description'     => 'Pages prepared for the soutenance walkthrough.',
                'cover_image_url' => null,
                'cover_color'     => '#6366F1',
                'technique_tags'    => ['Digital', 'Sketch'],
                'visibility'        => 'public',
                'review_status'     => 'approved',
                'is_for_sale'       => true,
                'price_personal'    => 9.99,
                'price_commercial'  => 24.99,
                'total_sales'       => 12,
                'likes_count'       => 86,
                'views_count'       => 640,
            ]
        );

        $this->seedPages($book, 'zahira', 99, 5, 'digital');
        $this->syncCoverFromFirstPage($book);
    }

    private function syncCoverFromFirstPage(Sketchbook $sketchbook): void
    {
        $cover = $sketchbook->pages()->orderBy('order_index')->value('image_url_processed');

        if ($cover) {
            $sketchbook->update(['cover_image_url' => $cover]);
        }
    }

    private function nextPageImage(string $style): string
    {
        $pool = $this->drawingPools[$style] ?? $this->drawingPools['mixed'];
        $cursor = $this->poolCursors[$style] ?? 0;
        $file = $pool[$cursor % count($pool)];
        $this->poolCursors[$style] = $cursor + 1;

        return $file;
    }

    private function seedSocialGraph(User $presenter, User $collector, array $artistUsers): void
    {
        $allBooks = Sketchbook::where('visibility', 'public')->get();

        foreach ([$presenter, $collector] as $viewer) {
            foreach ($artistUsers as $artist) {
                Follow::firstOrCreate([
                    'follower_id' => $viewer->id,
                    'followed_id' => $artist->id,
                ]);
            }
        }

        foreach ($allBooks->take(12) as $idx => $book) {
            Like::firstOrCreate([
                'user_id'       => $presenter->id,
                'sketchbook_id' => $book->id,
            ]);

            SketchbookView::updateOrCreate(
                [
                    'user_id'       => $presenter->id,
                    'sketchbook_id' => $book->id,
                ],
                [
                    'updated_at' => Carbon::now()->subHours($idx + 1),
                    'created_at' => Carbon::now()->subDays($idx + 2),
                ]
            );
        }
    }

    private function seedPurchases(User $collector, array $marketplaceBooks): void
    {
        foreach (array_slice($marketplaceBooks, 0, 4) as $book) {
            Purchase::firstOrCreate(
                [
                    'buyer_id'      => $collector->id,
                    'sketchbook_id' => $book->id,
                    'license_type'  => 'personal',
                    'status'        => 'completed',
                ],
                [
                    'artist_id'        => $book->user_id,
                    'amount_paid'      => $book->price_personal ?? 14.99,
                    'currency'         => 'usd',
                    'platform_fee_pct' => 15,
                    'artist_share'     => round((float) ($book->price_personal ?? 14.99) * 0.85, 2),
                    'download_token'   => Str::random(64),
                    'token_expires_at' => now()->addDays(30),
                    'created_at'       => now()->subDays(rand(2, 20)),
                ]
            );
        }
    }

    private function seedNotifications(User $presenter, array $artistUsers): void
    {
        if ($artistUsers === []) {
            return;
        }

        $samples = [
            [
                'type' => 'new_follower',
                'data' => [
                    'from_user'    => $artistUsers[0]->display_name,
                    'from_user_id' => $artistUsers[0]->id,
                ],
            ],
            [
                'type' => 'sketchbook_like',
                'data' => [
                    'from_user'     => $artistUsers[1]->display_name ?? 'An artist',
                    'sketchbook_id' => Sketchbook::where('user_id', $artistUsers[0]->id)->value('id'),
                ],
            ],
            [
                'type' => 'live_start',
                'data' => [
                    'artist_name' => $artistUsers[2]->display_name ?? 'Live artist',
                    'session_title' => 'Live Inking Session',
                ],
            ],
            [
                'type' => 'sale_success',
                'data' => [
                    'sketchbook_title' => 'Medina Morning Sketches',
                    'buyer_name'       => 'Maya Chen',
                    'amount'           => 19.99,
                ],
            ],
        ];

        foreach ($samples as $i => $sample) {
            Notification::updateOrCreate(
                [
                    'user_id' => $presenter->id,
                    'type'    => $sample['type'],
                ],
                [
                    'data'       => $sample['data'],
                    'created_at' => Carbon::now()->subHours($i + 1),
                ]
            );
        }
    }

    private function printSummary(
        User $admin,
        User $presenter,
        User $collector,
        array $artistUsers,
        array $marketplaceBooks
    ): void {
        $this->command?->info('');
        $this->command?->info('✅  SoutenanceSeeder complete');
        $this->command?->info('    Artists           : ' . count($artistUsers));
        $this->command?->info('    Public sketchbooks: ' . Sketchbook::where('visibility', 'public')->count());
        $this->command?->info('    Sketchbook pages  : ' . Page::count());
        $this->command?->info('    Marketplace listings: ' . count($marketplaceBooks));
        $this->command?->info('');
        $this->command?->info('Admin     : admin@sketchify.com / admin123');
        $this->command?->info('Presenter : zahira@sketchify.demo / password');
        $this->command?->info('Collector : collector@sketchify.demo / password');
        $this->command?->info('Artists   : *@sketchify.demo / password');
        $this->command?->info('');
        $this->command?->info('Run: php artisan storage:link  (if /storage images 404)');
        $this->command?->info('');
    }
}
