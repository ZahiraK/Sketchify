<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Page extends Model
{
    // Pages only have created_at, no updated_at needed
    public $timestamps = false;
    const CREATED_AT = 'created_at';

    protected $fillable = [
        'sketchbook_id',
        'order_index',
        'is_starred',
        'image_url_original',
        'image_url_processed',
        'image_url_thumbnail',
        'ai_status',
        'ai_failure_reason',
        'is_preview_ready',
        'is_visible',
    ];

    protected $casts = [
        'is_starred'       => 'boolean',
        'is_preview_ready' => 'boolean',
        'is_visible'       => 'boolean',
        'order_index'      => 'integer',
        'created_at'       => 'datetime',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }

    // ── Accessors ─────────────────────────────────────────────────────────────

    /**
     * Returns the best available image URL for display.
     * Processed > Original — never exposes raw S3 paths directly.
     */
    public function getDisplayImageAttribute(): string
    {
        return $this->image_url_processed ?? $this->image_url_original;
    }
}