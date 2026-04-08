<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Comment extends Model
{
    public $timestamps = false;
    const CREATED_AT = 'created_at';

    protected $casts = [
        'created_at' => 'datetime',
    ];

    protected $fillable = ['user_id', 'sketchbook_id', 'body', 'likes'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function sketchbook(): BelongsTo
    {
        return $this->belongsTo(Sketchbook::class);
    }

    public function likedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'comment_likes', 'comment_id', 'user_id')
                    ->withPivot('created_at');
    }
}
