<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\ArtistOnboardingController;

// Public Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/social-login', [AuthController::class, 'socialLogin']);
Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
Route::post('/forgot-password', [AuthController::class, 'sendResetLink']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);
Route::post('/resend-verification', [AuthController::class, 'resendVerification']);

use App\Http\Controllers\Api\SketchbookController;
use App\Http\Controllers\Api\DashboardController;


// Protected Routes (Only logged-in users with a token can access)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    // The onboarding route
    Route::post('/artist/onboarding', [ArtistOnboardingController::class, 'store']);

    // Get the current logged-in user
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // ── Dashboard ────────────────────────────────────────────────────────────
    Route::get('artist/dashboard/stats', [DashboardController::class, 'stats']);

    // ── Sketchbooks ──────────────────────────────────────────────────────────
    // NOTE: 'archived' MUST come before {id} — otherwise Laravel matches
    // "archived" as an ID and throws a 404.

    Route::get('artist/sketchbooks/archived', [SketchbookController::class, 'archived']);
    Route::get('artist/sketchbooks', [SketchbookController::class, 'index']);
    Route::post('artist/sketchbooks', [SketchbookController::class, 'store']);
    Route::get('artist/sketchbooks/{id}', [SketchbookController::class, 'show']);
    Route::put('artist/sketchbooks/{id}', [SketchbookController::class, 'update']);
    Route::delete('artist/sketchbooks/{id}', [SketchbookController::class, 'destroy']);
    Route::patch('artist/sketchbooks/{id}/archive', [SketchbookController::class, 'toggleArchive']);
});

