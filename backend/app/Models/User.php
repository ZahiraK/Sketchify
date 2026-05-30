<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'username',
        'display_name',
        'email',
        'password',
        'location',
        'is_artist',
        'is_admin',
        'bio',
        'art_style',
        'avatar_url',
        'social_links',
        'studio_name',
        'brand_color',
        'mediums',
        'balance',
        'account_plan',
        'storage_limit_mb',
        'storage_used_mb',
        'is_verified',
        'stripe_account_id',
        'stripe_customer_id',
        'default_payment_method_id',
        'payout_email',
        'marketplace_listings_count',
        'is_banned',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
        'stripe_account_id',
        'stripe_customer_id',
        'default_payment_method_id',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_artist' => 'boolean',
            'is_admin' => 'boolean',
            'is_verified' => 'boolean',
            'is_banned' => 'boolean',
            'social_links' => 'array',
            'mediums' => 'array',
            'balance' => 'decimal:2',
            'storage_limit_mb' => 'integer',
            'storage_used_mb' => 'integer',
        ];
    }

    // ── Relationships ─────────────────────────────────────────────────────────

    // Sketchbooks this user owns
    public function sketchbooks(): HasMany
    {
        return $this->hasMany(Sketchbook::class);
    }

    // Notifications received by this user
    public function notifications(): HasMany
    {
        return $this->hasMany(Notification::class);
    }

    // Marketplace purchases where this user is the buyer
    public function purchases(): HasMany
    {
        return $this->hasMany(Purchase::class, 'buyer_id');
    }

    // Marketplace sales where this user is the artist
    public function marketplaceSales(): HasMany
    {
        return $this->hasMany(Purchase::class, 'artist_id');
    }

    // Users this user is following
    public function following(): HasMany
    {
        return $this->hasMany(Follow::class, 'follower_id');
    }

    // Users who follow this user
    public function followers(): HasMany
    {
        return $this->hasMany(Follow::class, 'followed_id');
    }

    // Sketchbooks this user has liked
    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }

    // Reviews this user has written
    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    // Live sessions this user has hosted
    public function liveSessions(): HasMany
    {
        return $this->hasMany(LiveSession::class);
    }

    // Conversations this user is part of (as user_one)
    public function conversationsAsOne(): HasMany
    {
        return $this->hasMany(Conversation::class, 'user_one_id');
    }

    // Conversations this user is part of (as user_two)
    public function conversationsAsTwo(): HasMany
    {
        return $this->hasMany(Conversation::class, 'user_two_id');
    }

    // Messages sent by this user
    public function messages(): HasMany
    {
        return $this->hasMany(Message::class, 'sender_id');
    }

    // Users that this user has blocked
    public function blockedUsers(): HasMany
    {
        return $this->hasMany(BlockedUser::class, 'user_id');
    }

    // Users who have blocked this user
    public function blockedByUsers(): HasMany
    {
        return $this->hasMany(BlockedUser::class, 'blocked_id');
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Get all conversations for this user regardless of which side they're on.
     */
    public function getAllConversations()
    {
        return Conversation::where('user_one_id', $this->id)
            ->orWhere('user_two_id', $this->id)
            ->orderBy('updated_at', 'desc');
    }

    /**
     * Check if this user is following another user.
     */
    public function isFollowing(int $userId): bool
    {
        return $this->following()->where('followed_id', $userId)->exists();
    }

    /**
     * Get follower count.
     */
    public function followerCount(): int
    {
        return $this->followers()->count();
    }

    /**
     * Get storage usage as percentage.
     */
    public function storagePercent(): int
    {
        if ($this->storage_limit_mb === 0)
            return 0;
        return min(round(($this->storage_used_mb / $this->storage_limit_mb) * 100), 100);
    }

    /**
     * Check if this user is blocking another user.
     */
    public function isBlocking(int $userId): bool
    {
        return $this->blockedUsers()->where('blocked_id', $userId)->exists();
    }

    /**
     * Check if this user is blocked by another user.
     */
    public function isBlockedBy(int $userId): bool
    {
        return $this->blockedByUsers()->where('user_id', $userId)->exists();
    }

    /**
     * Whether this user has an active Pro (premium) subscription.
     */
    public function isPro(): bool
    {
        return $this->account_plan === 'premium';
    }

    /**
     * Legacy plan slug used in marketplace fee tiers and UI.
     */
    public function getPlanAttribute(): string
    {
        return $this->isPro() ? 'pro' : 'free';
    }
}
