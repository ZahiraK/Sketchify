<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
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
            'social_links' => 'array',
            'mediums' => 'array', 
            'balance' => 'decimal:2',
            'storage_limit_mb' => 'integer',
            'storage_used_mb' => 'integer',
        ];
    }
}
