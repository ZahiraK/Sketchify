<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Sketchbook;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class ArtistSeeder extends Seeder
{
    public function run(): void
    {
        $artistTemplates = [
            [
                'name' => 'Elena Rostova',
                'username' => 'elena_r',
                'art_style' => 'Pencil Sketching',
                'avatar' => 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1544273677-242d22277d32?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1545641203-7d072a14e3b2?auto=format&fit=crop&q=80&w=400',
                ]
            ],
            [
                'name' => 'Marcus Thorne',
                'username' => 'marcus_t',
                'art_style' => 'Watercolor',
                'avatar' => 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1525909002-1b05e0c869d8?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1515405299443-f71bb7bb8856?auto=format&fit=crop&q=80&w=400',
                ]
            ],
            [
                'name' => 'Sarah Jenkins',
                'username' => 'sarah_j',
                'art_style' => 'Digital Art',
                'avatar' => 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1563089145-599997674d42?auto=format&fit=crop&q=80&w=400',
                ]
            ],
            [
                'name' => 'David Chen',
                'username' => 'david_c',
                'art_style' => 'Oil Painting',
                'avatar' => 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1582201942988-13e60e4556ee?auto=format&fit=crop&q=80&w=400',
                ]
            ],
            [
                'name' => 'Nina West',
                'username' => 'nina_w',
                'art_style' => 'Pencil Sketching',
                'avatar' => 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=81&w=400',
                    'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=82&w=400',
                ]
            ],
            [
                'name' => 'Leo Russo',
                'username' => 'leo_r',
                'art_style' => 'Watercolor',
                'avatar' => 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1525909002-1b05e0c869d8?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1525909002-1b05e0c869d8?auto=format&fit=crop&q=81&w=400',
                    'https://images.unsplash.com/photo-1525909002-1b05e0c869d8?auto=format&fit=crop&q=82&w=400',
                ]
            ],
            [
                'name' => 'Chloe Baker',
                'username' => 'chloe_b',
                'art_style' => 'Digital Art',
                'avatar' => 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=81&w=400',
                    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=82&w=400',
                ]
            ],
            [
                'name' => 'Julian M.',
                'username' => 'julian_m',
                'art_style' => 'Oil Painting',
                'avatar' => 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=150',
                'works' => [
                    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=400',
                    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=81&w=400',
                    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=82&w=400',
                ]
            ]
        ];

        foreach ($artistTemplates as $data) {
            $mediums = [];
            if ($data['art_style'] === 'Pencil Sketching') $mediums = ['Pencil', 'Pen'];
            else if ($data['art_style'] === 'Watercolor') $mediums = ['Watercolor', 'Water'];
            else if ($data['art_style'] === 'Digital Art') $mediums = ['Digital', 'Photoshop', 'Procreate'];
            else if ($data['art_style'] === 'Oil Painting') $mediums = ['Oil', 'Acrylic'];

            $user = User::updateOrCreate(
                ['email' => $data['username'] . '@example.com'],
                [
                    'username' => $data['username'],
                    'display_name' => $data['name'],
                    'password' => Hash::make('password'),
                    'is_artist' => true,
                    'art_style' => $data['art_style'],
                    'avatar_url' => $data['avatar'],
                    'bio' => 'Professional ' . $data['art_style'] . ' artist specializing in fine arts.',
                    'mediums' => $mediums,
                ]
            );

            if ($user->sketchbooks()->count() === 0) {
                foreach ($data['works'] as $index => $workUrl) {
                    Sketchbook::create([
                        'user_id' => $user->id,
                        'title' => $data['name'] . ' - Collection ' . ($index + 1),
                        'description' => 'A showcase of my recent ' . $data['art_style'] . ' works.',
                        'cover_image_url' => $workUrl,
                        'is_archived' => false,
                    ]);
                }
            }
        }
    }
}
