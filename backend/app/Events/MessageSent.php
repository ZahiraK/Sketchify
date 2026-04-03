<?php

namespace App\Events;

use App\Models\Message;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class MessageSent implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public array $messageData;

    public function __construct(Message $message)
    {
        $sender = $message->sender;
        $this->messageData = [
            'id'              => $message->id,
            'conversation_id' => $message->conversation_id,
            'sender_id'       => $message->sender_id,
            'content'         => $message->content,
            'is_read'         => $message->is_read,
            'created_at'      => $message->created_at?->toIso8601String(),
            'sender' => [
                'id'       => $sender?->id,
                'username' => $sender?->username,
                'avatar'   => $sender?->avatar,
            ],
        ];
    }

    /**
     * Broadcast on the private conversation channel.
     * Both participants listen to this channel.
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('conversation.' . $this->messageData['conversation_id']),
        ];
    }

    public function broadcastAs(): string
    {
        return 'message.sent';
    }
}
