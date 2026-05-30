<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Notification;
use App\Models\VerificationToken;
use App\Support\PlatformSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use App\Mail\VerificationCodeMail;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Mail\ResetPasswordMail;

class AuthController extends Controller
{
    // -----------------------------------------------------
    // 1. REGISTER (Generate Code & Send Email)
    // -----------------------------------------------------
    public function register(Request $request)
    {
        if (!PlatformSettings::isOn('allow_registrations')) {
            return response()->json(['message' => 'New registrations are currently disabled.'], 403);
        }

        $request->validate([
            'username' => 'required|string|max:50|unique:users',
            'email' => 'required|string|email|max:100|unique:users',
            'password' => 'required|string|min:6',
        ], [
            'username.unique' => 'This username is already taken.',
            'email.unique' => 'The email has already been taken.',
        ]);

        // Create User (Unverified)
        $user = User::create([
            'username' => $request->username,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'is_artist' => false,
            'is_admin' => false,
            'is_verified' => false,
        ]);

        // Notify admins about new user
        if (PlatformSettings::isOn('new_user_alert')) {
            $admins = User::where('is_admin', true)->get();
            foreach ($admins as $admin) {
                Notification::create([
                    'user_id' => $admin->id,
                    'type'    => 'new_user',
                    'data'    => [
                        'username'   => $user->username,
                        'avatar_url' => $user->avatar_url,
                        'message'    => "@{$user->username} joined",
                    ],
                ]);
            }
        }

        // GENERATE CODE
        $code = (string) rand(100000, 999999);

        // SAVE CODE TO DB (Only once!)
        VerificationToken::create([
            'email' => $request->email,
            'code' => $code,
            'expires_at' => Carbon::now()->addMinutes(15),
        ]);

        // SEND EMAIL
        try {
            Mail::to($request->email)->send(new VerificationCodeMail($code));
        } catch (\Exception $e) {
            // Log error if email fails, but don't stop the user from registering
            Log::error("Mail Error: " . $e->getMessage());
        }

        // Create Token & Return
        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token,
            'message' => 'Account created. Please check your email for the code.'
        ], 201);
    }

    // -----------------------------------------------------
    // 2. VERIFY EMAIL (Check Code)
    // -----------------------------------------------------
    public function verifyEmail(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'code' => 'required|string|size:6'
        ]);

        // Find the code
        $record = VerificationToken::where('email', $request->email)
            ->where('code', $request->code)
            ->first();

        // Check validity
        if (!$record) {
            return response()->json(['message' => 'Invalid code.'], 400);
        }
        if (Carbon::now()->greaterThan($record->expires_at)) {
            return response()->json(['message' => 'This code has expired.'], 400);
        }

        // Verify the User
        $user = User::where('email', $request->email)->first();
        if ($user) {
            $user->is_verified = true;
            $user->save();
        }

        // Delete the used code
        $record->delete();

        return response()->json(['message' => 'Email verified successfully!', 'user' => $user]);
    }

    // -----------------------------------------------------
    // 3. LOGIN
    // -----------------------------------------------------
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ]);
        }

        if (!$user->is_verified) {
            throw ValidationException::withMessages([
                'email' => ['Please verify your email address before logging in.'],
            ]);
        }

        if ($user->is_banned) {
            throw ValidationException::withMessages([
                'email' => ['Your account has been suspended. Contact support for help.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    // -----------------------------------------------------
    // 4. SOCIAL LOGIN
    // -----------------------------------------------------
    public function socialLogin(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'username' => 'required|string'
        ]);

        $user = User::where('email', $request->email)->first();

        if (!$user) {
            if (!PlatformSettings::isOn('allow_registrations')) {
                return response()->json(['message' => 'New registrations are currently disabled.'], 403);
            }

            $user = User::create([
                'email' => $request->email,
                'username' => $request->username,
                'password' => Hash::make(Str::random(24)),
                'is_artist' => false,
                'is_admin' => false,
                'is_verified' => true,
            ]);

            // Notify admins about new social user
            if (PlatformSettings::isOn('new_user_alert')) {
                $admins = User::where('is_admin', true)->get();
                foreach ($admins as $admin) {
                    Notification::create([
                        'user_id' => $admin->id,
                        'type'    => 'new_user',
                        'data'    => [
                            'username'   => $user->username,
                            'avatar_url' => $user->avatar_url,
                            'message'    => "@{$user->username} joined via Social",
                        ],
                    ]);
                }
            }
        } else {
            // Force verification update for existing accounts
            $user->is_verified = true;
            $user->save();
        }

        // Refresh to ensure we send the 'is_verified' = 1 to React
        $user->refresh();

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    // -----------------------------------------------------
    // 5. LOGOUT
    // -----------------------------------------------------
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->json(['message' => 'Logged out successfully']);
    }

    // -----------------------------------------------------
    // 6. FORGOT PASSWORD (Send Link)
    // -----------------------------------------------------
    public function sendResetLink(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email'
        ], [
            'email.exists' => 'We could not find an account with that email address.'
        ]);

        // Generate a random secure token
        $token = Str::random(64);

        // Save it to Laravel's default password resets table
        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $request->email],
            ['token' => $token, 'created_at' => Carbon::now()]
        );

        // Send the email
        Mail::to($request->email)->send(new ResetPasswordMail($token, $request->email));

        return response()->json(['message' => 'Password reset link sent to your email.']);
    }

    // -----------------------------------------------------
    // 7. RESET PASSWORD (Save New Password)
    // -----------------------------------------------------
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email' => 'required|email|exists:users,email',
            'token' => 'required|string',
            'password' => 'required|string|min:6'
        ]);

        // Check if the token matches the database
        $resetRecord = DB::table('password_reset_tokens')
            ->where('email', $request->email)
            ->where('token', $request->token)
            ->first();

        if (!$resetRecord) {
            return response()->json(['message' => 'Invalid or expired password reset link.'], 400);
        }

        // Find user and update password
        $user = User::where('email', $request->email)->first();
        $user->password = Hash::make($request->password);
        $user->save();

        // Delete the token so it can't be used again
        DB::table('password_reset_tokens')->where('email', $request->email)->delete();

        return response()->json(['message' => 'Password has been successfully reset.']);
    }

    // -----------------------------------------------------
    // 8. RESEND VERIFICATION CODE
    // -----------------------------------------------------
    public function resendVerification(Request $request)
    {
        $request->validate(['email' => 'required|email']);

        // Generate a new code
        $code = (string) rand(100000, 999999);

        // Update existing token or create a new one
        VerificationToken::updateOrCreate(
            ['email' => $request->email],
            ['code' => $code, 'expires_at' => Carbon::now()->addMinutes(15)]
        );

        // Send the new email
        Mail::to($request->email)->send(new VerificationCodeMail($code));

        return response()->json(['message' => 'A new verification code has been sent.']);
    }
}
