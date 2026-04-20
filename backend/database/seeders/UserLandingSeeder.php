<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\User;
use App\Models\Sketchbook;
use App\Models\SketchbookView;
use App\Models\Like;
use App\Models\Follow;
use App\Models\Livesession;
use Carbon\Carbon;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class UserLandingSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Create or Find our Main Test User
        $mainUser = User::firstOrCreate(
            ['email' => 'zahira@sketchify.test'], // Assuming this might be the user testing, or just a dummy
            [
                'username' => 'zahira',
                'password' => Hash::make('password'),
                'display_name' => 'Zahira',
                'is_verified' => true,
                'is_artist' => true,
                'brand_color' => '#6366F1'
            ]
        );

        // 2. Clear out older related data so we can seed fresh state
        // Be careful not to wipe entire database, only what is necessary
        SketchbookView::where('user_id', $mainUser->id)->delete();
        Follow::where('follower_id', $mainUser->id)->delete();
        Like::where('user_id', $mainUser->id)->delete();

        // Let's also attach these relationships to ALL real users in the system to be safe
        $allRealUsers = User::where('is_artist', true)->get();

        // 3. Create a bunch of beautiful Artists for discovery
        $artistData = [
            [
                'username' => 'sarah_inks',
                'display_name' => 'Sarah Ahmed',
                'avatar_url' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
                'art_style' => 'Character Design'
            ],
            [
                'username' => 'mikael_draws',
                'display_name' => 'Mikael V.',
                'avatar_url' => 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&q=80&w=200',
                'art_style' => 'Concept Art'
            ],
            [
                'username' => 'elena.watercolor',
                'display_name' => 'Elena G.',
                'avatar_url' => 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=200',
                'art_style' => 'Watercolor Landscapes'
            ],
            [
                'username' => 'urban_sketcher_dan',
                'display_name' => 'Dan Roberts',
                'avatar_url' => 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&q=80&w=200',
                'art_style' => 'Urban Sketching'
            ],
            [
                'username' => 'pixel_master',
                'display_name' => 'Alex Chin',
                'avatar_url' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
                'art_style' => 'Digital Illustration'
            ]
        ];

        $createdArtists = [];
        foreach ($artistData as $aData) {
            $createdArtists[] = User::firstOrCreate(
                ['username' => $aData['username']],
                array_merge($aData, [
                    'email' => $aData['username'] . '@sketchify.test',
                    'password' => Hash::make('password'),
                    'is_artist' => true,
                    'mediums' => json_encode(['Digital', 'Ink']),
                    'account_plan' => 'premium',
                ])
            );
        }

        // 4. Create Cover Images for Sketchbooks
        $covers = [
            'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800', // Abstract paint
            'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800', // Colored pencils
            'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800', // Paint palette
            'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800', // Notebook
            'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800', // Paint mixing
            'https://images.unsplash.com/photo-1501696461415-6bd6660c6742?auto=format&fit=crop&q=80&w=800', // Drawing desk
        ];

        // Let's create Sketchbooks for these artists
        $allSketchbooks = [];
        $i = 0;
        foreach ($createdArtists as $artist) {
            // Create 3 sketchbooks per artist
            for ($k = 1; $k <= 3; $k++) {
                $cover = $covers[($i++) % count($covers)];
                $sb = Sketchbook::forceCreate([
                    'user_id' => $artist->id,
                    'title' => 'My Collection Vol ' . $k,
                    'description' => 'A wonderful collection of sketches.',
                    'cover_image_url' => $cover,
                    'technique_tags' => json_encode(['Digital', 'Watercolor', 'Sketch']),
                    'visibility' => 'public',
                    'created_at' => Carbon::now()->subDays(rand(1, 40)),
                ]);
                $allSketchbooks[] = $sb;
            }
        }

        // 5. Seed 'Continue Where You Left Off' 
        // We will make the users view 4 sketchbooks
        foreach ($allRealUsers as $u) {
            for ($v = 0; $v < 4; $v++) {
                SketchbookView::forceCreate([
                    'user_id' => $u->id,
                    'sketchbook_id' => $allSketchbooks[$v]->id,
                    'created_at' => Carbon::now(),
                    'updated_at' => Carbon::now()->subHours($v) // recent views
                ]);
            }
        }

        // 6. Seed 'Likes'
        foreach ($allRealUsers as $u) {
            for ($L = 0; $L < 3; $L++) {
                Like::firstOrCreate([
                    'user_id' => $u->id,
                    'sketchbook_id' => $allSketchbooks[$L]->id
                ]);
            }
        }

        // 7. Seed 'Follows' to prime recommendations and Live Sessions
        // Users follow artist [0] and [1]
        foreach ($allRealUsers as $u) {
            Follow::firstOrCreate(['follower_id' => $u->id, 'followed_id' => $createdArtists[0]->id]);
            Follow::firstOrCreate(['follower_id' => $u->id, 'followed_id' => $createdArtists[1]->id]);
        }

        // 8. Create Live Sessions
        Livesession::query()->delete(); // Reset sessions so they are fresh
        
        // Active Live session for followed artist
        Livesession::forceCreate([
            'user_id' => $createdArtists[0]->id,
            'title' => 'Live Inking Session - Character Art',
            'status' => 'live',
            'started_at' => Carbon::now()->subMinutes(15),
            'stream_url' => 'https://tse4.mm.bing.net/th/id/OIP.1JYMX_8y8STd3wCBoEfo2gAAAA?w=360&h=480&rs=1&pid=ImgDetMain&o=7&rm=3'
        ]);

        // Scheduled Live session for another followed artist
        Livesession::forceCreate([
            'user_id' => $createdArtists[1]->id,
            'title' => 'Watercolor Techniques Q&A',
            'status' => 'scheduled',
            'started_at' => Carbon::now()->addDays(2),
            'stream_url' => 'https://tse2.mm.bing.net/th/id/OIP.EAiHRKxQkgx3MZxagtyw3QHaJQ?rs=1&pid=ImgDetMain&o=7&rm=3'
        ]);

        // Active Live session for an unfollowed artist
        Livesession::forceCreate([
            'user_id' => $createdArtists[3]->id,
            'title' => 'Urban Sketching from Paris',
            'status' => 'live',
            'started_at' => Carbon::now()->subMinutes(5),
            'stream_url' => 'https://tse3.mm.bing.net/th/id/OIP.FTyNbNLj4EWFE-NiT-QOzAHaLG?rs=1&pid=ImgDetMain&o=7&rm=3'
        ]);

        echo "UserLandingSeeder completed successfully. Dummy artists, sketchbooks, views, follows, and live sessions have been populated for the landing page.\n";
    }
}
