<?php

namespace App\Support;

class YoutubeUrl
{
    public static function extractVideoId(?string $url): ?string
    {
        if (!$url || trim($url) === '') {
            return null;
        }

        $url = trim($url);

        if (preg_match('/(?:youtube\.com\/(?:watch\?(?:[^&]+&)*v=|embed\/|live\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/', $url, $m)) {
            return $m[1];
        }

        return null;
    }

    public static function isValid(?string $url): bool
    {
        return self::extractVideoId($url) !== null;
    }

    public static function embedUrl(?string $url, bool $autoplay = true): ?string
    {
        $id = self::extractVideoId($url);
        if (!$id) {
            return null;
        }

        $params = $autoplay ? '?autoplay=1&rel=0&modestbranding=1' : '?rel=0&modestbranding=1';

        return "https://www.youtube.com/embed/{$id}{$params}";
    }

    public static function thumbnailUrl(?string $url): ?string
    {
        $id = self::extractVideoId($url);
        if (!$id) {
            return null;
        }

        return "https://img.youtube.com/vi/{$id}/hqdefault.jpg";
    }
}
