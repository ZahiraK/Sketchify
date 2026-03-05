<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ArtistOnboardingController extends Controller
{
    public function store(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'displayName' => 'required|string|max:100',
            'location' => 'required|string',
            'bio' => 'required|min:10',
            'studioName' => 'required|string|max:100', 
            'avatar' => 'nullable|image|max:2048', 
        ]);

        return DB::transaction(function () use ($request, $user) {
            $avatarPath = $user->avatar_url;
            // Handle File Upload
            if ($request->hasFile('avatar')) {
                $avatarPath = $request->file('avatar')->store('avatars', 'public');
            }

            $user->update([
                'display_name' => $request->displayName,
                'location' => $request->location,
                'bio' => $request->bio,
                'social_links' => json_decode($request->socials, true),
                'studio_name' => $request->studioName,
                'brand_color' => $request->brandColor,
                'is_artist' => true,
            ]);

            return response()->json(['status' => 'success']);
        });
    }
}
