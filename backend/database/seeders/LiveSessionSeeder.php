<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\LiveSession;

class LiveSessionSeeder extends Seeder
{
    public function run(): void
    {
        $artists = User::where('is_artist', true)->get();

        if ($artists->isEmpty()) {
            $this->command->warn('No artists found. Skipping LiveSessionSeeder.');
            return;
        }

        $sessionData = [
            [
                'title' => 'Drawing Fundamentals Live',
                'status' => 'live',
                'started_at' => now(),
                'ended_at' => null,
            ],
            [
                'title' => 'Color Theory Workshop',
                'status' => 'live',
                'started_at' => now()->subMinutes(10),
                'ended_at' => null,
            ],
            [
                'title' => 'Cyberpunk Character Design',
                'status' => 'ended',
                'started_at' => now()->subDays(1),
                'ended_at' => now()->subDays(1)->addHours(2),
            ],
            [
                'title' => 'Anatomy for Artists',
                'status' => 'live',
                'started_at' => now()->subMinutes(5),
                'ended_at' => null,
            ],
            [
                'title' => 'Landscape Painting Session',
                'status' => 'live',
                'started_at' => now(),
                'ended_at' => null,
            ],
            [
                'title' => 'Interactive Q&A: Getting Started with Digital Art',
                'status' => 'scheduled',
                'message' => 'Hey artists! 👋 I will be hosting an interactive Q&A session this Friday to answer all your questions about transitioning from traditional to digital mediums. Prepare your questions!',
                'started_at' => now()->addDays(2)->setHour(18)->setMinute(0),
                'ended_at' => null,
            ],
            [
                'title' => 'Mastering Procreate Brushes',
                'status' => 'scheduled',
                'message' => 'I’ve prepared a massive collection of custom brushes and I’m going to show you exactly how I use them. Set your reminders so you don’t miss the drop! 🎨🚀',
                'started_at' => now()->addDays(5)->setHour(15)->setMinute(30),
                'ended_at' => null,
            ],
            [
                'title' => 'Speedpaint Challenge Analysis',
                'status' => 'scheduled',
                'message' => 'Starting in 5 minutes! Grab your tools and let\'s analyze some speedpaints.',
                'started_at' => now()->addMinutes(5),
                'ended_at' => null,
            ],
        ];

        $artImages = [
            'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800',
            'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80&w=800',
        ];

        $count = 0;
        foreach ($sessionData as $index => $data) {
            LiveSession::create([
                'user_id' => $artists[$index % $artists->count()]->id,
                'title' => $data['title'],
                'status' => $data['status'],
                'message' => $data['message'] ?? null,
                'started_at' => $data['started_at'],
                'ended_at' => $data['ended_at'],
                'stream_url' => $artImages[$index % count($artImages)],
            ]);
            $count++;
        }

        $this->command->info("Seeded {$count} live sessions!");
    }
}
