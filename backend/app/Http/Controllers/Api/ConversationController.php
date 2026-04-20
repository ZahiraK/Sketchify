<?php

namespace App\Http\Controllers\Api;

use App\Events\MessageSent;
use App\Http\Controllers\Controller;
use App\Models\Conversation;
use App\Models\Message;
use App\Models\MessageReaction;
use App\Models\BlockedUser;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class ConversationController extends Controller
{
    // ── GET /api/conversations ───────────────────────────────────────────────
    public function index(Request $request)
    {
        $userId = $request->user()->id;

        // Fetch all IDs once to avoid N+1 queries in the map below
        $myBlockedIds = BlockedUser::where('user_id', $userId)->pluck('blocked_id')->toArray();
        $blockedMeIds = BlockedUser::where('blocked_id', $userId)->pluck('user_id')->toArray();

        $conversations = Conversation::has('messages')
            ->where(function($q) use ($userId) {
                $q->where('user_one_id', $userId)
                  ->orWhere('user_two_id', $userId);
            })
            ->where(function($q) use ($userId) {
                $q->whereNull('hidden_for_ids')
                  ->orWhereJsonDoesntContain('hidden_for_ids', $userId);
            })
            ->with(['userOne', 'userTwo', 'latestMessage'])
            ->get()
            ->map(function (\App\Models\Conversation $conv) use ($userId, $myBlockedIds, $blockedMeIds) {
                $other = $conv->getOtherUser($userId);
                $latest = $conv->latestMessage->first();
                
                $otherId = $other?->id;
                $iBlocked = in_array($otherId, $myBlockedIds);
                $theyBlocked = in_array($otherId, $blockedMeIds);

                return [
                    'id'            => $conv->id,
                    'other_user'    => [
                        'id'       => $other?->id,
                        'username' => $other?->username,
                        'name'     => $other?->display_name ?? $other?->username,
                        'avatar'   => $other?->avatar_url,
                    ],
                    'i_blocked_them'   => $iBlocked,
                    'they_blocked_me'  => $theyBlocked,
                    'last_message'  => $latest ? [
                        'id'             => $latest->id,
                        'content'        => $latest->content,
                        'image_url'      => $latest->image_url,
                        'audio_url'      => $latest->audio_url,
                        'is_deleted'     => (bool)$latest->is_deleted,
                        'hidden_for_ids' => $latest->hidden_for_ids,
                        'created_at'     => $latest->created_at?->diffForHumans(),
                        'is_mine'        => $latest->sender_id == $userId,
                    ] : null,
                    'unread_count'  => $conv->unreadCountFor($userId),
                    'updated_at'    => $conv->updated_at?->toIso8601String(),
                ];
            })
            ->sortByDesc('updated_at')
            ->values();

        return response()->json(['success' => true, 'data' => $conversations]);
    }

    // ── POST /api/conversations ──────────────────────────────────────────────
    // Start or retrieve a conversation with another user
    public function store(Request $request)
    {
        $request->validate(['user_id' => 'required|exists:users,id']);

        $authId  = $request->user()->id;
        $otherId = (int) $request->user_id;

        if ($authId === $otherId) {
            return response()->json(['message' => 'Cannot chat with yourself.'], 422);
        }

        // Find existing conversation between the two users
        $conversation = Conversation::where(function ($q) use ($authId, $otherId) {
            $q->where('user_one_id', $authId)->where('user_two_id', $otherId);
        })->orWhere(function ($q) use ($authId, $otherId) {
            $q->where('user_one_id', $otherId)->where('user_two_id', $authId);
        })->first();

        if (!$conversation) {
            $conversation = Conversation::create([
                'user_one_id' => $authId,
                'user_two_id' => $otherId,
            ]);
        }

        return response()->json(['success' => true, 'conversation_id' => $conversation->id]);
    }

    // ── GET /api/conversations/{id}/messages ─────────────────────────────────
    public function messages(Request $request, int $id)
    {
        $userId = $request->user()->id;
        $conversation = Conversation::findOrFail($id);

        // Ensure user is a participant
        abort_if(
            $conversation->user_one_id != $userId && $conversation->user_two_id != $userId,
            403
        );

        // Mark incoming messages as read
        Message::where('conversation_id', $id)
            ->where('sender_id', '!=', $userId)
            ->where('is_read', false)
            ->update(['is_read' => true]);

        // Update conversation's updated_at to reflect activity
        $conversation->touch();

        $messages = $conversation->messages()
            ->where(function($q) use ($userId) {
                $q->whereNull('hidden_for_ids')
                  ->orWhereJsonDoesntContain('hidden_for_ids', $userId);
            })
            ->with(['sender:id,username,avatar_url', 'replyTo', 'reactions'])
            ->reorder()
            ->orderBy('created_at', 'asc')
            ->orderBy('id', 'asc')
            ->get()
            ->map(fn($m) => [
                'id'         => $m->id,
                'sender_id'  => $m->sender_id,
                'content'    => $m->is_deleted ? null : $m->content,
                'is_read'    => $m->is_read,
                'is_mine'    => $m->sender_id == $userId,
                'is_edited'  => $m->is_edited,
                'is_deleted' => $m->is_deleted,
                'reply_to'   => $m->replyTo ? [
                    'id' => $m->replyTo->id,
                    'is_mine' => $m->replyTo->sender_id == $userId,
                    'content' => $m->replyTo->is_deleted ? null : $m->replyTo->content,
                    'image_url' => $m->replyTo->image_url,
                    'audio_url' => $m->replyTo->audio_url,
                ] : null,
                'image_url'  => $m->image_url,
                'audio_url'  => $m->audio_url,
                'created_at' => $m->created_at?->toIso8601String(),
                'time_formatted' => $m->created_at?->format('H:i'),
                'sender'     => [
                    'username' => $m->sender?->username,
                    'avatar'   => $m->sender?->avatar_url,
                ],
                'reactions'  => $m->reactions->groupBy('reaction')->map(fn($group) => [
                    'emoji' => $group->first()->reaction,
                    'count' => $group->count(),
                    'me'    => $group->contains('user_id', $userId),
                ])->values(),
            ]);

        $other = $conversation->getOtherUser($userId);
        
        $iBlocked = BlockedUser::where('user_id', $userId)->where('blocked_id', $other?->id)->exists();
        $theyBlocked = BlockedUser::where('user_id', $other?->id)->where('blocked_id', $userId)->exists();

        return response()->json([
            'success'  => true,
            'data'     => $messages,
            'other_user' => [
                'id'       => $other?->id,
                'username' => $other?->username,
                'name'     => $other?->display_name ?? $other?->username,
                'avatar'   => $other?->avatar_url,
            ],
            'i_blocked_them'   => $iBlocked,
            'they_blocked_me'  => $theyBlocked,
            'is_other_typing' => Cache::get("typing_{$id}_{$other?->id}", false),
        ]);
    }

    // ── POST /api/conversations/{id}/messages ────────────────────────────────
    public function sendMessage(Request $request, int $id)
    {
        $request->validate([
            'content'     => 'nullable|string|max:2000',
            'image'       => 'nullable|image|max:10240', // 10MB max
            'audio'       => 'nullable|file|mimes:webm,mp3,wav,ogg,m4a,mp4|max:10240',
            'reply_to_id' => 'nullable|exists:messages,id'
        ]);

        if (!$request->filled('content') && !$request->hasFile('image') && !$request->hasFile('audio')) {
            return response()->json(['message' => 'Content, image or audio is required.'], 422);
        }

        $userId = $request->user()->id;
        $conversation = Conversation::findOrFail($id);

        abort_if(
            $conversation->user_one_id != $userId && $conversation->user_two_id != $userId,
            403
        );

        // Check for blocked users
        $otherUser = $conversation->getOtherUser($userId);
        if ($otherUser) {
            $otherId = $otherUser->id;
            $isBlocked = BlockedUser::where(function($q) use ($userId, $otherId) {
                $q->where('user_id', $userId)->where('blocked_id', $otherId)
                  ->orWhere('user_id', $otherId)->where('blocked_id', $userId);
            })->exists();

            if ($isBlocked) {
                return response()->json(['message' => 'Cannot send message. User is blocked.'], 403);
            }
        }

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('chat_images', 'public');
        }

        $audioPath = null;
        if ($request->hasFile('audio')) {
            $audioPath = $request->file('audio')->store('chat_audio', 'public');
        }

        $message = Message::create([
            'conversation_id' => $id,
            'sender_id'       => $userId,
            'content'         => $request->input('content'),
            'image_path'      => $imagePath,
            'audio_path'      => $audioPath,
            'reply_to_id'     => $request->input('reply_to_id'),
            'is_read'         => false,
        ]);

        // Unhide conversation for both users if it was hidden
        $conversation->update(['hidden_for_ids' => null]);

        // Load sender relation for the event
        $message->load('sender:id,username,avatar_url');

        // Bump conversation timestamp so it sorts to the top
        $conversation->touch();

        // 🔴 Broadcast via WebSocket (Reverb)
        broadcast(new MessageSent($message))->toOthers();

        return response()->json([
            'success' => true,
            'data'    => [
                'id'         => $message->id,
                'sender_id'  => $message->sender_id,
                'content'    => $message->content,
                'image_url'  => $message->image_url,
                'audio_url'  => $message->audio_url,
                'is_read'    => $message->is_read,
                'is_mine'    => true,
                'is_edited'  => false,
                'is_deleted' => false,
                'reply_to'   => null,
                'time_formatted' => $message->created_at?->format('H:i'),
                'created_at' => $message->created_at?->toIso8601String(),
                'reactions'  => [],
            ],
        ], 201);
    }

    // ── GET /api/conversations/unread-count ──────────────────────────────────
    public function unreadCount(Request $request)
    {
        $userId = $request->user()->id;

        $convIds = Conversation::where('user_one_id', $userId)
            ->orWhere('user_two_id', $userId)
            ->pluck('id');

        $count = Message::whereIn('conversation_id', $convIds)
            ->where('sender_id', '!=', $userId)
            ->where('is_read', false)
            ->count();

        return response()->json(['success' => true, 'count' => $count]);
    }

    // ── PATCH /api/messages/{id} ─────────────────────────────────────────────
    public function updateMessage(Request $request, int $id)
    {
        $request->validate(['content' => 'required|string|max:2000']);
        $userId = $request->user()->id;
        
        $message = Message::findOrFail($id);

        if ($message->sender_id != $userId || $message->is_deleted) {
            return response()->json(['message' => 'Unauthorized or deleted'], 403);
        }

        $message->update([
            'content' => $request->input('content'),
            'is_edited' => true,
        ]);

        return response()->json(['success' => true]);
    }

    // ── DELETE /api/messages/{id} ────────────────────────────────────────────
    public function deleteMessage(Request $request, int $id)
    {
        $userId = $request->user()->id;
        $message = Message::findOrFail($id);
        $mode = $request->input('mode', 'everyone'); // 'me' or 'everyone'

        $conversation = $message->conversation;
        abort_if(
            $conversation->user_one_id != $userId && $conversation->user_two_id != $userId,
            403
        );

        if ($mode === 'everyone') {
            if ($message->sender_id != $userId) {
                return response()->json(['message' => 'Unauthorized to delete for everyone'], 403);
            }
            $message->update([
                'content' => null,
                'is_deleted' => true,
            ]);
        } else {
            // Mode 'me'
            $hiddens = $message->hidden_for_ids ?? [];
            if (!in_array($userId, $hiddens)) {
                $hiddens[] = $userId;
                $message->update(['hidden_for_ids' => $hiddens]);
            }
        }

        return response()->json(['success' => true]);
    }

    // ── DELETE /api/conversations/{id} ───────────────────────────────────────
    public function deleteConversation(Request $request, int $id)
    {
        $userId = $request->user()->id;
        $conversation = Conversation::findOrFail($id);

        abort_if(
            $conversation->user_one_id != $userId && $conversation->user_two_id != $userId,
            403
        );

        // Hide the conversation
        $hiddens = $conversation->hidden_for_ids ?? [];
        if (!in_array($userId, $hiddens)) {
            $hiddens[] = $userId;
            $conversation->update(['hidden_for_ids' => $hiddens]);
        }

        // Also hide all existing messages for this user (Delete for me effect)
        Message::where('conversation_id', $id)
            ->where(function($q) use ($userId) {
                $q->whereNull('hidden_for_ids')
                  ->orWhereJsonDoesntContain('hidden_for_ids', $userId);
            })
            ->each(function($msg) use ($userId) {
                $h = $msg->hidden_for_ids ?? [];
                $h[] = $userId;
                $msg->update(['hidden_for_ids' => $h]);
            });

        return response()->json(['success' => true]);
    }

    // ── POST /api/messages/bulk-delete ───────────────────────────────────────
    public function bulkDelete(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'exists:messages,id',
            'mode' => 'required|in:me,everyone'
        ]);

        $userId = $request->user()->id;
        $mode = $request->input('mode');
        $ids = $request->input('ids');

        $messages = Message::whereIn('id', $ids)->get();

        foreach ($messages as $message) {
            $conversation = $message->conversation;
            if (!$conversation || ($conversation->user_one_id !== $userId && $conversation->user_two_id !== $userId)) continue;

            if ($mode === 'everyone') {
                if ($message->sender_id == $userId) {
                    $message->update(['content' => null, 'is_deleted' => true]);
                }
            } else {
                $hiddens = $message->hidden_for_ids ?? [];
                if (!in_array($userId, $hiddens)) {
                    $hiddens[] = $userId;
                    $message->update(['hidden_for_ids' => $hiddens]);
                }
            }
        }

        return response()->json(['success' => true]);
    }

    // ── POST /api/conversations/{id}/typing ──────────────────────────────────
    public function typing(Request $request, int $id)
    {
        $userId = $request->user()->id;
        $conversation = Conversation::findOrFail($id);

        abort_if(
            $conversation->user_one_id != $userId && $conversation->user_two_id != $userId,
            403
        );

        Cache::put("typing_{$id}_{$userId}", true, 5); // expires in 5 seconds

        return response()->json(['success' => true]);
    }

    public function toggleReaction(Request $request, int $id)
    {
        $request->validate(['reaction' => 'required|string']);
        $userId = $request->user()->id;
        $reactionType = $request->input('reaction');

        $message = Message::findOrFail($id);
        $conversation = $message->conversation;

        abort_if(
            $conversation->user_one_id != $userId && $conversation->user_two_id != $userId,
            403
        );

        $existing = MessageReaction::where([
            'message_id' => $id,
            'user_id'    => $userId,
            'reaction'   => $reactionType,
        ])->first();

        if ($existing) {
            $existing->delete();
        } else {
            MessageReaction::create([
                'message_id' => $id,
                'user_id'    => $userId,
                'reaction'   => $reactionType,
            ]);
        }

        return response()->json(['success' => true]);
    }

    public function toggleBlock(Request $request, $id)
    {
        $request->validate([
            'report' => 'nullable|boolean'
        ]);
        $authId = $request->user()->id;
        $targetId = (int)$id;
        $report = $request->input('report', false);

        if ($authId === $targetId) {
            return response()->json(['message' => 'Cannot block yourself.'], 422);
        }

        $block = BlockedUser::where('user_id', $authId)->where('blocked_id', $targetId)->first();

        if ($block) {
            $block->delete();
            return response()->json(['success' => true, 'is_blocked' => false]);
        }

        BlockedUser::create([
            'user_id'    => $authId,
            'blocked_id' => $targetId
        ]);

        // If reporting, find last 5 messages in shared conversations
        if ($report) {
            $conversations = Conversation::where(function($q) use ($authId, $targetId) {
                $q->where('user_one_id', $authId)->where('user_two_id', $targetId);
            })->orWhere(function($q) use ($authId, $targetId) {
                $q->where('user_one_id', $targetId)->where('user_two_id', $authId);
            })->get();

            foreach ($conversations as $conv) {
                $msgs = Message::where('conversation_id', $conv->id)
                    ->orderBy('created_at', 'desc')
                    ->limit(5)
                    ->get();
                
                // For demonstration, we just log them. In a real app, this would be an admin review request.
                \Log::info("User {$authId} reported User {$targetId}. Last 5 messages from Conversation {$conv->id} sent for review.", [
                    'messages' => $msgs->pluck('content')->toArray()
                ]);
            }
        }

        return response()->json(['success' => true, 'is_blocked' => true]);
    }

    public function unblock(Request $request, $userId)
    {
        $authId = $request->user()->id;
        $targetId = (int)$userId;

        \Log::info("Unblock request from User {$authId} for Target User {$targetId}");

        $block = BlockedUser::where('user_id', $authId)->where('blocked_id', $targetId)->first();

        if (!$block) {
            \Log::warning("Unblock failed: No block record found for User {$authId} -> Target {$targetId}");
            return response()->json(['message' => 'L\'utilisateur n\'est pas bloqué.'], 404);
        }

        $block->delete();
        \Log::info("User {$authId} successfully unblocked User {$targetId}");

        return response()->json(['success' => true]);
    }

    public function getBlockedUsers(Request $request)
    {
        $blockedIds = BlockedUser::where('user_id', $request->user()->id)->pluck('blocked_id');
        return response()->json(['success' => true, 'data' => $blockedIds]);
    }
}
