<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class LandingCache
{
    public static function key(int $userId): string
    {
        return 'landing_user_' . $userId;
    }

    public static function forget(int $userId): void
    {
        Cache::forget(self::key($userId));
    }
}
