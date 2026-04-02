<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Notification;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class NotificationSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where('username', 'Apple_User_298')->first();
        
        if (!$user) {
            echo "Apple_User_298 not found!\n";
            return;
        }

        $notifications = [
            [
                'type' => 'new_follower',
                'data' => [
                    'from_user' => 'Vincent Van Gogh',
                    'from_user_id' => 2,
                ],
                'created_at' => Carbon::now()->subMinutes(15),
            ],
            [
                'type' => 'sketchbook_like',
                'data' => [
                    'from_user' => 'Claude Monet',
                    'sketchbook_id' => 1,
                ],
                'created_at' => Carbon::now()->subHours(2),
            ],
            [
                'type' => 'new_message',
                'data' => [
                    'from_user' => 'Pablo Picasso',
                    'message' => 'Your recent sketchbook is amazing!',
                    'sketchbook_id' => 3,
                ],
                'created_at' => Carbon::now()->subDays(1),
            ],
            [
                'type' => 'system_alert',
                'data' => [
                    'from_user' => 'Sketchify Team',
                    'alert_type' => 'welcome',
                    'message' => 'Welcome to Sketchify!',
                ],
                'created_at' => Carbon::now()->subDays(5),
            ]
        ];

        foreach ($notifications as $notif) {
            Notification::create([
                'user_id' => $user->id,
                'type' => $notif['type'],
                'data' => $notif['data'],
                'read_at' => null,
                'created_at' => $notif['created_at'],
            ]);
        }

        echo "Notifications seeded for Apple_User_298.\n";
    }
}
