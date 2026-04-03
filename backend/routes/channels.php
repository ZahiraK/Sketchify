<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('App.Models.User.{id}', function ($user, $id) {
    return (int) $user->id === (int) $id;
});

// Private channel for a conversation — only the two participants may subscribe
Broadcast::channel('conversation.{conversationId}', function ($user, $conversationId) {
    $conv = \App\Models\Conversation::find($conversationId);
    if (!$conv) return false;
    return (int)$user->id === (int)$conv->user_one_id
        || (int)$user->id === (int)$conv->user_two_id;
});
