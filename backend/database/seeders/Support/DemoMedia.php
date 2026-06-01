<?php

namespace Database\Seeders\Support;

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class DemoMedia
{
    private const ASSETS_DIR = __DIR__ . '/../assets/drawings';

    /**
     * Copy a bundled seeder asset into public storage (or reuse if already cached).
     */
    public static function fromAsset(string $filename, string $relativePath): string
    {
        $source = self::ASSETS_DIR . '/' . ltrim($filename, '/');

        if (!is_file($source) || filesize($source) < 1024) {
            throw new \RuntimeException("Missing or invalid demo asset: {$filename}");
        }

        $disk = Storage::disk('public');

        if (!$disk->exists($relativePath)) {
            $disk->put($relativePath, File::get($source));
        }

        return self::publicUrl($relativePath);
    }

    /**
     * Download a remote image into public storage (or reuse if already cached).
     * Used for avatars only — sketchbook pages use bundled drawing assets.
     */
    public static function storeFromUrl(string $url, string $relativePath): string
    {
        $disk = Storage::disk('public');

        if ($disk->exists($relativePath)) {
            return self::publicUrl($relativePath);
        }

        try {
            $response = Http::timeout(45)
                ->withHeaders(['User-Agent' => 'SketchifySeeder/1.0'])
                ->get($url);

            if (!$response->successful()) {
                return $url;
            }

            $disk->put($relativePath, $response->body());

            return self::publicUrl($relativePath);
        } catch (\Throwable) {
            return $url;
        }
    }

    public static function publicUrl(string $relativePath): string
    {
        return '/storage/' . ltrim(str_replace('\\', '/', $relativePath), '/');
    }
}
