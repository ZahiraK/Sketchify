<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

class Message extends Model
{
    public $timestamps = true;
    const CREATED_AT = 'created_at';
    const UPDATED_AT = 'updated_at';

    protected $fillable = [
        'conversation_id',
        'sender_id',
        'content',
        'image_path',
        'audio_path',
        'is_read',
        'reply_to_id',
        'is_edited',
        'is_deleted',
        'hidden_for_ids',
    ];

    protected $casts = [
        'is_read'    => 'boolean',
        'is_edited'  => 'boolean',
        'is_deleted'     => 'boolean',
        'hidden_for_ids' => 'array',
        'created_at'     => 'datetime',
        'updated_at'     => 'datetime',
    ];

    protected $appends = ['image_url', 'audio_url'];

    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image_path) return null;
        // Use Storage::url() to correctly handle Windows backslash paths
        return Storage::disk('public')->url(
            str_replace('\\', '/', $this->image_path)
        );
    }

    public function getAudioUrlAttribute(): ?string
    {
        if (!$this->audio_path) return null;
        return Storage::disk('public')->url(
            str_replace('\\', '/', $this->audio_path)
        );
    }

    // ── Relationships ─────────────────────────────────────────────────────────

    public function conversation(): BelongsTo
    {
        return $this->belongsTo(Conversation::class);
    }

    public function sender(): BelongsTo
    {
        return $this->belongsTo(User::class, 'sender_id');
    }


    public function replyTo(): BelongsTo
    {
        return $this->belongsTo(Message::class, 'reply_to_id');
    }

    public function reactions(): HasMany
    {
        return $this->hasMany(MessageReaction::class);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    public function markAsRead(): void
    {
        $this->update(['is_read' => true]);
    }
}