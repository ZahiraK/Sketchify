<?php

namespace App\Services\Marketplace;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class DownloadAssetResolver
{
    /** @var array<string, string> */
    private array $tempFiles = [];

    public function resolve(?string $url): ?string
    {
        if (!$url) {
            return null;
        }

        $url = trim($url);

        if (str_contains($url, '/storage/')) {
            $path = parse_url($url, PHP_URL_PATH) ?? $url;
            $relative = ltrim($path, '/');
            if (str_starts_with($relative, 'storage/')) {
                $relative = substr($relative, 8);
            }
            $local = storage_path('app/public/' . $relative);
            if (is_readable($local)) {
                return $local;
            }
        }

        if (str_starts_with($url, '/storage/')) {
            $local = storage_path('app/public/' . ltrim(substr($url, 9), '/'));
            if (is_readable($local)) {
                return $local;
            }
        }

        if (str_starts_with($url, 'http://') || str_starts_with($url, 'https://')) {
            return $this->downloadToTemp($url);
        }

        return null;
    }

    private function downloadToTemp(string $url): ?string
    {
        if (isset($this->tempFiles[$url])) {
            return $this->tempFiles[$url];
        }

        try {
            $response = Http::timeout(30)->get($url);
            if (!$response->successful()) {
                return null;
            }

            $ext = pathinfo(parse_url($url, PHP_URL_PATH) ?? '', PATHINFO_EXTENSION) ?: 'jpg';
            $temp = storage_path('app/temp/' . Str::random(20) . '.' . $ext);
            if (!is_dir(dirname($temp))) {
                mkdir(dirname($temp), 0755, true);
            }
            file_put_contents($temp, $response->body());
            $this->tempFiles[$url] = $temp;

            return $temp;
        } catch (\Throwable) {
            return null;
        }
    }

    public function __destruct()
    {
        foreach ($this->tempFiles as $temp) {
            if (is_file($temp)) {
                @unlink($temp);
            }
        }
    }
}
