<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

class SketchbookView extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'sketchbook_id',
        'last_page_id',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }

    public function lastPage(): BelongsTo
    {
        return $this->belongsTo(Page::class, 'last_page_id');
    }

    /**
     * Views the user can still open (public or own, not archived unless own).
     */
    public function scopeAccessibleSketchbooks(Builder $query, int $userId): Builder
    {
        return $query->whereHas('sketchbook', function (Builder $sketchbookQuery) use ($userId) {
            $sketchbookQuery
                ->where('is_archived', false)
                ->where(function (Builder $visibilityQuery) use ($userId) {
                    $visibilityQuery
                        ->where('visibility', 'public')
                        ->orWhere('user_id', $userId);
                });
        });
    }
}
