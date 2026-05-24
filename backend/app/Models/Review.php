<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Review extends Model
{
    public $timestamps = false;
    const CREATED_AT = 'created_at';

    protected $fillable = [
        'user_id',
        'sketchbook_id',
        'transaction_id',
        'rating',
        'comment',
    ];

    protected $casts = [
        'rating'     => 'integer',
        'created_at' => 'datetime',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    // The buyer who left the review
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }

    // Proof of purchase — only verified buyers can review
    public function transaction(): BelongsTo
    {
        return $this->belongsTo(Transaction::class);
    }

    public function purchase(): BelongsTo
    {
        return $this->belongsTo(Purchase::class);
    }

    public static function buyerCanReview(int $userId, int $sketchbookId): bool
    {
        return Purchase::where('buyer_id', $userId)
            ->where('sketchbook_id', $sketchbookId)
            ->where('status', 'completed')
            ->exists();
    }
}