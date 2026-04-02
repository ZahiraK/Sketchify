<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class TranslationController extends Controller
{
    /**
     * Translate dynamic text using DeepL API.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return \Illuminate\Http\Response
     */
    public function translate(Request $request)
    {
        $request->validate([
            'text' => 'required|string',
            'target_lang' => 'required|string|in:en,fr,es,de,ar',
        ]);

        $text = $request->input('text');
        $targetLang = strtoupper($request->input('target_lang'));

        // DeepL uses 'EN-US' or 'EN-GB', but we'll map 'EN' to 'EN-US'
        if ($targetLang === 'EN') {
            $targetLang = 'EN-US';
        }

        // DeepL doesn't support 'AR' in the free tier API sometimes, 
        // but let's assume it does or handle the fallback.
        // If DeepL doesn't support the language, it will return an error.

        $cacheKey = 'trans_' . md5($text . '_' . $targetLang);

        // Cache for 7 days
        return Cache::remember($cacheKey, now()->addDays(7), function () use ($text, $targetLang) {
            $apiKey = config('services.deepl.key') ?? env('DEEPL_API_KEY');

            if (!$apiKey) {
                Log::error('DeepL API key is missing.');
                return ['translation' => $text];
            }

            try {
                $response = Http::withHeaders([
                    'Authorization' => 'DeepL-Auth-Key ' . $apiKey,
                ])->asForm()->post('https://api-free.deepl.com/v2/translate', [
                    'text' => [$text],
                    'target_lang' => $targetLang,
                ]);

                if ($response->successful()) {
                    $translations = $response->json('translations');
                    return ['translation' => $translations[0]['text'] ?? $text];
                }

                Log::error('DeepL API Error: ' . $response->body());
                return ['translation' => $text];
            } catch (\Exception $e) {
                Log::error('DeepL Exception: ' . $e->getMessage());
                return ['translation' => $text];
            }
        });
    }
}
