<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Conversation extends Model
{
    public $timestamps = true;
    const CREATED_AT = null; // No created_at column
    const UPDATED_AT = 'updated_at';

    protected $fillable = [
        'user_one_id',
        'user_two_id',
        'hidden_for_ids',
    ];

    protected $casts = [
        'updated_at' => 'datetime',
        'hidden_for_ids' => 'array',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    public function userOne(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_one_id');
    }

    public function userTwo(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_two_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(Message::class)->orderBy('created_at');
    }

    public function latestMessage(): HasMany
    {
        return $this->hasMany(Message::class)->latest('created_at')->limit(1);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Returns the other participant in the conversation
     * given the current user's ID.
     */
    public function getOtherUser(int $currentUserId): ?User
    {
        if ($this->user_one_id === $currentUserId) {
            return $this->userTwo;
        }
        return $this->userOne;
    }

    /**
     * Count unread messages for a given user in this conversation.
     */
    public function unreadCountFor(int $userId): int
    {
        return $this->messages()
            ->where('sender_id', '!=', $userId)
            ->where('is_read', false)
            ->count();
    }
}