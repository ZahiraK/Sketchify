<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules\Password;

class SettingsController extends Controller
{
    /**
     * GET /api/artist/settings
     * Returns all settings data for the tabbed page.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        return response()->json([
            'profile' => [
                'display_name' => $user->display_name,
                'username' => $user->username,
                'email' => $user->email,
                'bio' => $user->bio,
                'location' => $user->location,
                'avatar_url' => $user->avatar_url,
                'is_verified' => $user->is_verified,
                'account_plan' => $user->account_plan,
            ],
            'studio' => [
                'studio_name' => $user->studio_name,
                'brand_color' => $user->brand_color ?? '#6366F1',
                'art_style' => $user->art_style,
                'mediums' => $user->mediums ?? [],
            ],
            'socials' => $user->social_links ?? [
                'instagram' => '',
                'twitter' => '',
                'behance' => '',
                'portfolio' => '',
                'isPublic' => true,
            ],
            'storage' => [
                'used_mb' => $user->storage_used_mb,
                'limit_mb' => $user->storage_limit_mb,
                'used_gb' => round($user->storage_used_mb / 1024, 2),
                'limit_gb' => round($user->storage_limit_mb / 1024, 2),
                'percent' => $user->storagePercent(),
            ],
            'payout' => [
                'balance'          => number_format((float) ($user->balance ?? 0), 2),
                'payout_email'     => $user->payout_email,
                'platform_fee_pct' => $user->isPro() ? 15 : 20,
            ],
        ]);
    }

    /**
     * PUT /api/artist/settings/profile
     * Update display name, username, bio, location, avatar.
     */
    public function updateProfile(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'display_name' => 'required|string|max:100',
            'username' => 'required|string|max:50|unique:users,username,' . $user->id,
            'bio' => 'nullable|string|max:500',
            'location' => 'nullable|string|max:100',
            'avatar' => 'nullable|image|max:2048',
        ]);

        $data = $request->only(['display_name', 'username', 'bio', 'location']);

        // Handle avatar upload
        if ($request->hasFile('avatar')) {
            // Delete old avatar
            if ($user->avatar_url) {
                $oldPath = str_replace(
                    Storage::disk('public')->url(''),
                    '',
                    $user->avatar_url
                );
                Storage::disk('public')->delete($oldPath);
            }

            $path = $request->file('avatar')->store(
                "avatars/{$user->id}",
                'public'
            );
            $data['avatar_url'] = Storage::disk('public')->url($path);
        }

        $user->update($data);

        return response()->json([
            'message' => 'Profile updated successfully.',
            'user' => [
                'display_name' => $user->display_name,
                'username' => $user->username,
                'bio' => $user->bio,
                'location' => $user->location,
                'avatar_url' => $user->avatar_url,
            ],
        ]);
    }

    /**
     * PUT /api/artist/settings/studio
     * Update studio name, brand color, art style, mediums.
     */
    public function updateStudio(Request $request)
    {
        $request->validate([
            'studio_name' => 'required|string|max:100',
            'brand_color' => 'required|string|regex:/^#[0-9A-Fa-f]{6}$/',
            'art_style' => 'nullable|string|max:100',
            'mediums' => 'nullable|array',
            'mediums.*' => 'string|max:50',
        ]);

        $request->user()->update([
            'studio_name' => $request->studio_name,
            'brand_color' => $request->brand_color,
            'art_style' => $request->art_style,
            'mediums' => $request->mediums ?? [],
        ]);

        return response()->json([
            'message' => 'Studio settings updated.',
            'brand_color' => $request->brand_color,
        ]);
    }

    /**
     * PUT /api/artist/settings/socials
     * Update social links and visibility.
     */
    public function updateSocials(Request $request)
    {
        $request->validate([
            'instagram' => ['nullable', 'string', 'regex:/^@?[\w.]{1,50}$/'],
            'twitter' => ['nullable', 'string', 'regex:/^@?[\w.]{1,50}$/'],
            'behance' => 'nullable|url|max:255',
            'portfolio' => 'nullable|url|max:255',
            'isPublic' => 'nullable|boolean',
        ]);

        $request->user()->update([
            'social_links' => [
                'instagram' => $request->input('instagram') ?: null,
                'twitter' => $request->input('twitter') ?: null,
                'behance' => $request->input('behance') ?: null,
                'portfolio' => $request->input('portfolio') ?: null,
                'isPublic' => $request->boolean('isPublic', true),
            ],
        ]);

        return response()->json(['message' => 'Social links updated.']);
    }

    /**
     * PUT /api/artist/settings/password
     * Change password — requires current password verification.
     */
    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required|string',
            'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()],
        ]);

        $user = $request->user();

        // Verify current password
        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'message' => 'Current password is incorrect.',
                'errors' => ['current_password' => ['Current password is incorrect.']],
            ], 422);
        }

        $user->update(['password' => Hash::make($request->password)]);

        return response()->json(['message' => 'Password changed successfully.']);
    }

    /**
     * PUT /api/artist/settings/payout
     * Update payout email for wallet withdrawals.
     */
    public function updatePayout(Request $request)
    {
        $request->validate([
            'payout_email' => 'required|email|max:255',
        ]);

        $user = $request->user();
        $user->update(['payout_email' => $request->payout_email]);

        return response()->json([
            'message'      => 'Payout email saved.',
            'payout_email' => $user->payout_email,
        ]);
    }
}
