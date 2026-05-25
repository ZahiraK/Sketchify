<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

class StorageUsage
{
    /** Minimum billed size per uploaded page (100 KB). */
    private const MIN_PAGE_KB = 100;

    public static function limitMbFor(User $user): int
    {
        return PlanConfig::storageLimitMbFor($user);
    }

    public static function usedMbFor(User $user): int
    {
        return (int) ($user->storage_used_mb ?? 0);
    }

    public static function fileSizeMb(UploadedFile $file): int
    {
        $bytes = max($file->getSize() ?: 0, self::MIN_PAGE_KB * 1024);

        return (int) ceil($bytes / 1024 / 1024);
    }

    public static function assertCanStore(User $user, int $sizeMb): void
    {
        $limit = self::limitMbFor($user);
        if ($limit <= 0) {
            return;
        }

        if (self::usedMbFor($user) + $sizeMb > $limit) {
            throw new HttpResponseException(response()->json([
                'message' => "Storage limit reached ({$limit} MB). Delete pages or upgrade to Pro for more space.",
                'storage_full' => true,
                'used_mb' => self::usedMbFor($user),
                'limit_mb' => $limit,
            ], 413));
        }
    }

    public static function add(User $user, int $sizeMb): void
    {
        if ($sizeMb <= 0) {
            return;
        }

        $user->increment('storage_used_mb', $sizeMb);
    }

    public static function subtract(User $user, int $sizeMb): void
    {
        if ($sizeMb <= 0) {
            return;
        }

        $next = max(0, self::usedMbFor($user) - $sizeMb);
        $user->update(['storage_used_mb' => $next]);
    }

    public static function sizeMbFromPublicUrl(?string $url, string $disk = 'public'): int
    {
        if (!$url) {
            return 0;
        }

        $baseUrl = Storage::disk($disk)->url('');
        $relative = ltrim(str_replace($baseUrl, '', $url), '/');
        if ($relative === '' || !Storage::disk($disk)->exists($relative)) {
            return self::MIN_PAGE_KB / 1024; // fallback ~0 MB, use min as 1 via ceil in fileSizeMb logic
        }

        $bytes = Storage::disk($disk)->size($relative);

        return (int) ceil(max($bytes, self::MIN_PAGE_KB * 1024) / 1024 / 1024);
    }

    /** Sum storage for all image fields on a page record. */
    public static function pageFilesMb(object $page, string $disk = 'public'): int
    {
        $urls = array_unique(array_filter([
            $page->image_url_original ?? null,
            $page->image_url_processed ?? null,
            $page->image_url_thumbnail ?? null,
        ]));

        $total = 0;
        foreach ($urls as $url) {
            $total += self::sizeMbFromPublicUrl($url, $disk);
        }

        return max($total, count($urls) > 0 ? 1 : 0);
    }
}
