<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SketchbookView extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'sketchbook_id',
    ];

    /**
     * The user who viewed the sketchbook.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * The sketchbook that was viewed.
     */
    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }
}
