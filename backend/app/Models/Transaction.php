<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    public $timestamps = false;
    const CREATED_AT = 'created_at';

    protected $fillable = [
        'buyer_id',
        'seller_id',
        'sketchbook_id',
        'stripe_payment_id',
        'amount_total',
        'amount_artist',
        'amount_platform',
        'status',
    ];

    protected $casts = [
        'amount_total'    => 'decimal:2',
        'amount_artist'   => 'decimal:2',
        'amount_platform' => 'decimal:2',
        'created_at'      => 'datetime',
    ];

    // ── Relationships ─────────────────────────────────────────────────────────

    public function buyer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'buyer_id');
    }

    public function seller(): BelongsTo
    {
        return $this->belongsTo(User::class, 'seller_id');
    }

    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }
}