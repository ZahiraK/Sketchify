<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class ArtAiValidator
{
    public static function baseUrl(): string
    {
        return rtrim((string) config('services.sketchify_ai.url', 'http://localhost:8001'), '/');
    }

    /**
     * @return array{ok: true}|array{ok: false, message: string, reason: string, ai_art_score: mixed, ai_non_art_score: mixed}
     */
    public static function validateFile(UploadedFile $file): array
    {
        $imageB64 = base64_encode(file_get_contents($file->path()));

        return self::validateBase64($imageB64);
    }

    /**
     * @return array{ok: true}|array{ok: false, message: string, reason: string, ai_art_score: mixed, ai_non_art_score: mixed}
     */
    public static function validateBase64(string $imageB64): array
    {
        try {
            $aiResponse = Http::timeout(30)
                ->post(self::baseUrl() . '/analyze', ['image_b64' => $imageB64]);

            if ($aiResponse->successful()) {
                $aiResult = $aiResponse->json();

                if (!($aiResult['is_art'] ?? true)) {
                    return [
                        'ok'               => false,
                        'message'          => 'This image does not appear to be artwork.',
                        'reason'           => $aiResult['reason'] ?? 'Our AI could not identify this as a drawing or painting.',
                        'ai_art_score'     => $aiResult['art_score'] ?? null,
                        'ai_non_art_score' => $aiResult['non_art_score'] ?? null,
                    ];
                }

                return ['ok' => true];
            }

            Log::warning('AI service returned non-200. Allowing upload.', [
                'status' => $aiResponse->status(),
            ]);
        } catch (\Exception $e) {
            Log::warning('AI service unreachable. Allowing upload.', ['error' => $e->getMessage()]);
        }

        return ['ok' => true];
    }
}
