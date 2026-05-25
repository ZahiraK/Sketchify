<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class ArtistOnboardingController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->is_artist) {
            return response()->json([
                'message' => 'You already have an artist account.',
            ], 403);
        }

        // ── Step 1: Validate the top-level request fields ─────────────────────
        $request->validate([
            'displayName' => 'required|string|max:100',
            'location'    => 'required|string|max:100',
            'bio'         => 'required|string|min:10',
            'art_style'   => 'required|string|max:100',   // maps to art_style column in DB
            'studioName'  => 'required|string|max:100',
            'brandColor'  => 'nullable|string|max:7',
            'mediums'     => 'nullable|string',            // JSON string — decoded below
            'socials'     => 'nullable|string',            // JSON string — decoded & validated below
            'avatar'      => 'nullable|image|max:2048',
        ]);

        // ── Step 2: Decode and validate social links format ───────────────────
        $socials = [];
        if ($request->socials) {
            $socials = json_decode($request->socials, true);

            // All social fields are optional but must be valid FORMAT if provided
            $socialsValidator = Validator::make($socials, [
                'instagram' => ['nullable', 'string', 'regex:/^@?[\w.]{1,50}$/'],
                'twitter'   => ['nullable', 'string', 'regex:/^@?[\w.]{1,50}$/'],
                'behance'   => 'nullable|url|max:255',
                'portfolio' => 'nullable|url|max:255',
                'isPublic'  => 'nullable|boolean',
            ], [
                // Custom error messages
                'instagram.regex'  => 'Instagram handle must be a valid format (e.g. @yourname)',
                'twitter.regex'    => 'Twitter handle must be a valid format (e.g. @yourname)',
                'behance.url'      => 'Behance must be a valid URL (e.g. https://behance.net/you)',
                'portfolio.url'    => 'Portfolio must be a valid URL (e.g. https://yoursite.com)',
            ]);

            if ($socialsValidator->fails()) {
                return response()->json([
                    'message' => 'Invalid social link format.',
                    'errors'  => $socialsValidator->errors(),
                ], 422);
            }
        }

        // ── Step 3: Decode mediums ─────────────────────────────────────────────
        $mediums = $request->mediums ? json_decode($request->mediums, true) : [];

        // ── Step 4: Save everything in a transaction ───────────────────────────
        return DB::transaction(function () use ($request, $user, $socials, $mediums) {
            $avatarPath = $user->avatar_url;

            if ($request->hasFile('avatar')) {
                $avatarPath = $request->file('avatar')->store('avatars', 'public');
            }

            $user->update([
                'display_name' => $request->displayName,
                'location'     => $request->location,
                'bio'          => $request->bio,
                'art_style'    => $request->art_style,   // ✅ correct column name
                'studio_name'  => $request->studioName,
                'brand_color'  => $request->brandColor,
                'mediums'      => $mediums,               // cast to array in User model
                'social_links' => $socials,               // cast to array in User model
                'avatar_url'   => $avatarPath,
                'is_artist'    => true,
            ]);

            return response()->json(['status' => 'success']);
        });
    }
}
