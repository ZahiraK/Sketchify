<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TranslationController extends Controller
{
    private const SUPPORTED_LANGS = ['en', 'fr', 'es', 'de', 'ar'];

    /**
     * Translate dynamic text using DeepL API.
     */
    public function translate(Request $request)
    {
        $request->validate([
            'text' => 'required|string',
            'target_lang' => 'required|string|in:' . implode(',', self::SUPPORTED_LANGS),
        ]);

        $text = $request->input('text');
        $targetLang = $this->normalizeTargetLang($request->input('target_lang'));

        if ($targetLang === 'EN-US') {
            return response()->json(['translation' => $text]);
        }

        $translation = $this->translateTexts([$text], $targetLang)[0] ?? $text;

        return response()->json(['translation' => $translation]);
    }

    /**
     * Batch translate multiple strings in one request (single DeepL call for uncached items).
     */
    public function translateBatch(Request $request)
    {
        $request->validate([
            'texts' => 'required|array|max:50',
            'texts.*' => 'string',
            'target_lang' => 'required|string|in:' . implode(',', self::SUPPORTED_LANGS),
        ]);

        $texts = array_values(array_filter(
            $request->input('texts'),
            fn ($text) => is_string($text) && trim($text) !== ''
        ));

        $targetLang = $this->normalizeTargetLang($request->input('target_lang'));

        if ($targetLang === 'EN-US' || empty($texts)) {
            return response()->json(['translations' => $texts]);
        }

        $translations = $this->translateTexts($texts, $targetLang);

        return response()->json(['translations' => $translations]);
    }

    private function normalizeTargetLang(string $lang): string
    {
        $targetLang = strtoupper($lang);

        return $targetLang === 'EN' ? 'EN-US' : $targetLang;
    }

    /**
     * @param  string[]  $texts
     * @return string[]
     */
    private function translateTexts(array $texts, string $targetLang): array
    {
        $results = [];
        $uncachedTexts = [];
        $uncachedIndexes = [];

        foreach ($texts as $index => $text) {
            $cacheKey = $this->cacheKey($text, $targetLang);
            $cached = Cache::get($cacheKey);

            if (is_array($cached) && array_key_exists('translation', $cached)) {
                $results[$index] = $cached['translation'];
                continue;
            }

            $uncachedTexts[] = $text;
            $uncachedIndexes[] = $index;
        }

        if (!empty($uncachedTexts)) {
            $apiKey = config('services.deepl.key') ?? env('DEEPL_API_KEY');

            if (!$apiKey) {
                Log::error('DeepL API key is missing.');
                foreach ($uncachedIndexes as $i => $originalIndex) {
                    $results[$originalIndex] = $uncachedTexts[$i];
                }
            } else {
                try {
                    $response = Http::withHeaders([
                        'Authorization' => 'DeepL-Auth-Key ' . $apiKey,
                    ])->asForm()->post('https://api-free.deepl.com/v2/translate', [
                        'text' => $uncachedTexts,
                        'target_lang' => $targetLang,
                    ]);

                    if ($response->successful()) {
                        $translations = $response->json('translations', []);

                        foreach ($uncachedIndexes as $i => $originalIndex) {
                            $translated = $translations[$i]['text'] ?? $uncachedTexts[$i];
                            $results[$originalIndex] = $translated;

                            Cache::put(
                                $this->cacheKey($uncachedTexts[$i], $targetLang),
                                ['translation' => $translated],
                                now()->addDays(7)
                            );
                        }
                    } else {
                        Log::error('DeepL API Error: ' . $response->body());
                        foreach ($uncachedIndexes as $i => $originalIndex) {
                            $results[$originalIndex] = $uncachedTexts[$i];
                        }
                    }
                } catch (\Exception $e) {
                    Log::error('DeepL Exception: ' . $e->getMessage());
                    foreach ($uncachedIndexes as $i => $originalIndex) {
                        $results[$originalIndex] = $uncachedTexts[$i];
                    }
                }
            }
        }

        ksort($results);

        return array_values($results);
    }

    private function cacheKey(string $text, string $targetLang): string
    {
        return 'trans_' . md5($text . '_' . $targetLang);
    }
}
