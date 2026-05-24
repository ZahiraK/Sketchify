<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Purchase extends Model
{
    protected $fillable = [
        'buyer_id', 'sketchbook_id', 'artist_id',
        'license_type', 'amount_paid', 'currency',
        'platform_fee_pct', 'artist_share',
        'stripe_payment_id', 'stripe_session_id',
        'download_token', 'token_expires_at',
        'downloaded_at', 'status',
    ];

    protected $casts = [
        'amount_paid'      => 'decimal:2',
        'artist_share'     => 'decimal:2',
        'token_expires_at' => 'datetime',
        'downloaded_at'    => 'datetime',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────
    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function artist(): BelongsTo
    {
        return $this->belongsTo(User::class, 'artist_id');
    }

    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }

    // ── Helpers ───────────────────────────────────────────────────────────────
    public function isTokenValid(): bool
    {
        return $this->status === 'completed'
            && $this->download_token !== null
            && ($this->token_expires_at === null || $this->token_expires_at->isFuture());
    }

    public static function buyerOwnsLicense(int $userId, int $sketchbookId, string $licenseType): bool
    {
        return static::where('buyer_id', $userId)
            ->where('sketchbook_id', $sketchbookId)
            ->where('license_type', $licenseType)
            ->where('status', 'completed')
            ->exists();
    }

    /** @return list<string> */
    public static function ownedLicensesFor(int $userId, int $sketchbookId): array
    {
        return static::where('buyer_id', $userId)
            ->where('sketchbook_id', $sketchbookId)
            ->where('status', 'completed')
            ->pluck('license_type')
            ->all();
    }
}
