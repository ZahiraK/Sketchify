<?php

namespace Database\Seeders;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Database\Seeder;

class ConversationSeeder extends Seeder
{
    public function run(): void
    {
        $users = User::take(4)->get();

        if ($users->count() < 2) {
            $this->command->warn('Need at least 2 users for ConversationSeeder.');
            return;
        }

        $exchanges = [
            [
                'users' => [0, 1],
                'messages' => [
                    [0, 'Hey! I love your sketchbooks. The watercolor series is amazing 🎨'],
                    [1, 'Thank you so much! That means a lot 😊'],
                    [0, 'How can I know the price of your premium collection?'],
                    [1, 'The premium bundle is 120 MAD. I\'ll send you the details!'],
                    [0, 'Perfect, when is your next live session?'],
                    [1, 'This Friday at 18:00! Set a reminder 🔔'],
                ],
            ],
            [
                'users' => [0, 2],
                'messages' => [
                    [2, 'Hi! Can I get more information about your digital art course?'],
                    [0, 'Of course! DM me and I\'ll share the full syllabus.'],
                    [2, 'Is the beginner pack still available?'],
                    [0, 'Yes, still available! Check my profile for the link.'],
                ],
            ],
            [
                'users' => [1, 2],
                'messages' => [
                    [1, 'Just saw your portrait session — incredible technique! 🔥'],
                    [2, 'Oh wow, thank you! I\'ve been practicing blending for months.'],
                    [1, 'What brushes do you use for the soft highlights?'],
                    [2, 'Mostly synthetic flat brushes for blocking, then a fan brush. Come to my live and I\'ll show you!'],
                    [1, 'I\'ll definitely be there 👏'],
                ],
            ],
        ];

        $count = 0;
        foreach ($exchanges as $exchange) {
            [$idxA, $idxB] = $exchange['users'];
            if (!isset($users[$idxA]) || !isset($users[$idxB])) continue;

            $userA = $users[$idxA];
            $userB = $users[$idxB];

            // Avoid duplicates
            $existing = Conversation::where(function ($q) use ($userA, $userB) {
                $q->where('user_one_id', $userA->id)->where('user_two_id', $userB->id);
            })->orWhere(function ($q) use ($userA, $userB) {
                $q->where('user_one_id', $userB->id)->where('user_two_id', $userA->id);
            })->first();

            $conv = $existing ?? Conversation::create([
                'user_one_id' => $userA->id,
                'user_two_id' => $userB->id,
            ]);

            foreach ($exchange['messages'] as $i => [$senderIdx, $content]) {
                $sender = $users[$senderIdx];
                Message::create([
                    'conversation_id' => $conv->id,
                    'sender_id'       => $sender->id,
                    'content'         => $content,
                    'is_read'         => $i < count($exchange['messages']) - 1, // last message unread
                ]);
            }

            $count++;
        }

        $this->command->info("Seeded {$count} conversations with demo messages!");
    }
}
