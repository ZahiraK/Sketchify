<?php

namespace App\Support;

use App\Models\Setting;
use Illuminate\Support\Facades\Cache;

class PlatformSettings
{
    private const CACHE_KEY = 'platform_settings_all';

    public static function all(): array
    {
        return Cache::remember(self::CACHE_KEY, 60, function () {
            return Setting::query()->pluck('value', 'key')->all();
        });
    }

    public static function get(string $key, ?string $default = null): ?string
    {
        $all = self::all();

        return array_key_exists($key, $all) ? (string) $all[$key] : $default;
    }

    public static function isOn(string $key): bool
    {
        return self::get($key) === '1';
    }

    public static function int(string $key, int $default): int
    {
        $value = self::get($key);

        return $value !== null && $value !== '' ? (int) $value : $default;
    }

    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /** Whether admin-facing system emails should be sent. */
    public static function adminEmailsEnabled(): bool
    {
        return self::isOn('email_notifications');
    }
}
