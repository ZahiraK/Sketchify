<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VerificationToken extends Model
{
    use HasFactory;

    protected $fillable = [
        'email',
        'code',
        'expires_at',
    ];

    // 'expires_at' is a timestamp not a text.
    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
        ];
    }
}
