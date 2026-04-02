<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Sketchbook;
use App\Models\SketchbookView;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class AppleUserHistorySeeder extends Seeder
{
    public function run(): void
    {
        // Get Apple_User_298
        $user = User::where('username', 'Apple_User_298')->first();
        
        if (!$user) {
            echo "Apple_User_298 not found!\n";
            return;
        }

        // Get some sketchbooks to add to history
        $sketchbooks = Sketchbook::take(8)->get();
        
        // Create view history with different timestamps and add technique tags
        $historyData = [
            [
                'sketchbook_id' => 1,
                'viewed_at' => Carbon::now()->subMinutes(30),
                'last_viewed_at' => '30 minutes ago',
                'tags' => ['Pencil', 'Sketch']
            ],
            [
                'sketchbook_id' => 2,
                'viewed_at' => Carbon::now()->subHours(2),
                'last_viewed_at' => '2 hours ago',
                'tags' => ['Watercolor', 'Paint']
            ],
            [
                'sketchbook_id' => 3,
                'viewed_at' => Carbon::now()->subHours(5),
                'last_viewed_at' => '5 hours ago',
                'tags' => ['Pen', 'Ink']
            ],
            [
                'sketchbook_id' => 4,
                'viewed_at' => Carbon::now()->subDays(1),
                'last_viewed_at' => '1 day ago',
                'tags' => ['Digital', 'Illustration']
            ],
            [
                'sketchbook_id' => 5,
                'viewed_at' => Carbon::now()->subDays(2),
                'last_viewed_at' => '2 days ago',
                'tags' => ['Oil', 'Paint']
            ],
            [
                'sketchbook_id' => 6,
                'viewed_at' => Carbon::now()->subDays(3),
                'last_viewed_at' => '3 days ago',
                'tags' => ['Acrylic', 'Abstract']
            ],
            [
                'sketchbook_id' => 7,
                'viewed_at' => Carbon::now()->subDays(4),
                'last_viewed_at' => '4 days ago',
                'tags' => ['Pencil', 'Portrait']
            ],
            [
                'sketchbook_id' => 8,
                'viewed_at' => Carbon::now()->subDays(5),
                'last_viewed_at' => '5 days ago',
                'tags' => ['Watercolor', 'Landscape']
            ],
        ];

        foreach ($historyData as $data) {
            $sketchbook = $sketchbooks->where('id', $data['sketchbook_id'])->first();
            
            if ($sketchbook) {
                // Update sketchbook with technique tags
                $sketchbook->technique_tags = $data['tags'];
                $sketchbook->save();
                
                SketchbookView::updateOrCreate(
                    [
                        'user_id' => $user->id,
                        'sketchbook_id' => $data['sketchbook_id']
                    ],
                    [
                        'updated_at' => $data['viewed_at'],
                        'created_at' => $data['viewed_at']
                    ]
                );
                
                echo "Added sketchbook '{$sketchbook->title}' to Apple_User_298 history ({$data['last_viewed_at']}) with tags: " . implode(', ', $data['tags']) . "\n";
            }
        }

        echo "Apple_User_298 history seeded successfully!\n";
    }
}
