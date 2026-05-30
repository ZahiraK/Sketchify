<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property string $title
 * @property string|null $cover_image_url
 * @property string|null $cover_color
 * @property int $user_id
 */
class Sketchbook extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'description',
        'cover_image_url',
        'cover_color',
        'paper_brand',
        'paper_format',
        'paper_type',
        'technique_tags',
        'category',          // personal | professional | completed
        'is_archived',       // soft-remove from main list
        'last_opened_at',    // for "Sort by Recently Opened"
        'is_for_sale',
        'marketplace_pending',
        'price',
        'price_personal',
        'price_commercial',
        'marketplace_description',
        'total_sales',
        'is_marketplace_boosted',
        'license_type',
        'visibility',
        'review_status',
        'admin_hidden_reason',
        'admin_hidden_at',
        'views_count',
        'likes_count',
        'allow_comments',    // whether viewers can post comments
    ];

    protected $casts = [
        'technique_tags' => 'array',
        'is_for_sale' => 'boolean',
        'marketplace_pending' => 'boolean',
        'is_archived' => 'boolean',
        'allow_comments' => 'boolean',
        'price' => 'decimal:2',
        'views_count' => 'integer',
        'likes_count' => 'integer',
        'last_opened_at' => 'datetime',
        'admin_hidden_at'  => 'datetime',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function pages(): HasMany
    {
        return $this->hasMany(Page::class)->orderBy('order_index');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class);
    }

    // ── Accessors ─────────────────────────────────────────────────────────────

    /**
     * Total page count — used in the UI card subtitle "120 page"
     */
    public function getPageCountAttribute(): int
    {
        return $this->pages()->count();
    }

    /**
     * Cover image URL with S3 fallback to cover color placeholder
     */
    public function getCoverAttribute(): array
    {
        return [
            'image' => $this->cover_image_url,
            'color' => $this->cover_color ?? '#3B82F6',
        ];
    }
}