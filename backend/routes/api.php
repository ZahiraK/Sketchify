<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\Api\ArtistOnboardingController;
use App\Http\Controllers\Api\SketchbookController;
use App\Http\Controllers\Api\SearchController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\SalesController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\SupportController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\PageController;
use App\Http\Controllers\Api\CommentController;
use App\Http\Controllers\Api\LandingController;
use App\Http\Controllers\Api\HistoryController;
use App\Http\Controllers\Api\SketchbookViewController;
use App\Http\Controllers\Api\LiveSessionController;
use App\Http\Controllers\Api\LibraryListController;
use App\Http\Controllers\Api\ConversationController;
use App\Http\Controllers\Api\MarketplaceController;
use App\Http\Controllers\Api\ProController;
use App\Http\Controllers\Api\PayoutController;
use App\Http\Controllers\Api\TranslationController;
use App\Http\Controllers\Api\AdminDashboardController;

// Public Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/social-login', [AuthController::class, 'socialLogin']);
Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
Route::post('/forgot-password', [AuthController::class, 'sendResetLink']);
Route::post('/reset-password', [AuthController::class, 'resetPassword']);
Route::post('/resend-verification', [AuthController::class, 'resendVerification']);

// ── Stripe webhook (no auth, raw body needed) ────────────────────────────────────────────
Route::post('marketplace/webhook', [MarketplaceController::class, 'webhook']);

// ── Marketplace Browse (public) ─────────────────────────────────────────────────
Route::get('marketplace', [MarketplaceController::class, 'index']);
Route::get('marketplace/tags', [MarketplaceController::class, 'trendingTags']);
Route::get('landing/discover', [LandingController::class, 'discover']);
Route::get('sketchbooks/by-technique', [SketchbookController::class, 'byTechnique']);
Route::get('sketchbooks/{id}/resolve', [SketchbookController::class, 'resolve'])->whereNumber('id');
Route::get('live-sessions/{id}', [LiveSessionController::class, 'show'])->whereNumber('id');
Route::get('marketplace/{username}/{sketchbook}', [MarketplaceController::class, 'show']);
Route::get('download/{token}', [MarketplaceController::class, 'download']);
Route::get('plans', [ProController::class, 'plans']);
Route::get('platform/status', [AdminDashboardController::class, 'platformStatus']);

// ── Public Profile Routes (no auth required) ──────────────────────────────────
Route::get('profile/{username}', [ProfileController::class, 'show']);
Route::get('profile/{username}/sketchbooks', [ProfileController::class, 'sketchbooks']);
Route::get('profile/{username}/sketchbooks/{id}', [ProfileController::class, 'sketchbookShow']);
Route::get('profile/{username}/reviews', [ProfileController::class, 'reviews']);
Route::get('profile/{username}/followers', [ProfileController::class, 'followers']);
Route::get('profile/{username}/following', [ProfileController::class, 'following']);
Route::get('profile/{username}/sketchbooks/{id}/comments', [CommentController::class, 'index']);

// Protected Routes (Only logged-in users with a token can access)
Route::middleware(['auth:sanctum', 'not_banned'])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    // The onboarding route
    Route::post('/artist/onboarding', [ArtistOnboardingController::class, 'store']);

    // Get the current logged-in user
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // ── Translation ───────────────────────────────────────────────────────────
    Route::post('/translate', [TranslationController::class, 'translate']);
    Route::post('/translate/batch', [TranslationController::class, 'translateBatch']);

    // ── Landing Page ──────────────────────────────────────────────────────────
    Route::get('/user/landing', [LandingController::class, 'index']);
    Route::get('/artists/categories', [LandingController::class, 'categories']);
    Route::get('/artists', [LandingController::class, 'artists']);
    Route::get('/history', [HistoryController::class, 'index']);
    Route::post('/sketchbooks/{id}/reading-progress', [SketchbookViewController::class, 'recordProgress'])->whereNumber('id');
    Route::get('/live-sessions', [LiveSessionController::class, 'index']);
    Route::post('/live-sessions/{id}/notify', [LiveSessionController::class, 'notify']);

    // ── Chat / Conversations ──────────────────────────────────────────────────
    Route::get('conversations/unread-count', [ConversationController::class, 'unreadCount']);
    Route::get('conversations', [ConversationController::class, 'index']);
    Route::post('conversations', [ConversationController::class, 'store']);
    Route::get('conversations/{id}/messages', [ConversationController::class, 'messages']);
    Route::post('conversations/{id}/messages', [ConversationController::class, 'sendMessage']);
    Route::patch('messages/{id}', [ConversationController::class, 'updateMessage']);
    Route::delete('messages/{id}', [ConversationController::class, 'deleteMessage']);
    Route::post('messages/bulk-delete', [ConversationController::class, 'bulkDelete']);
    Route::delete('conversations/{id}', [ConversationController::class, 'deleteConversation']);
    Route::post('conversations/{id}/typing', [ConversationController::class, 'typing']);
    Route::post('messages/{id}/react', [ConversationController::class, 'toggleReaction']);

    // ── Admin Routes ────────────────────────────────────────────────────────
    Route::middleware('admin')->group(function () {
        Route::get('admin/dashboard/stats', [AdminDashboardController::class, 'stats']);
        Route::get('admin/settings', [AdminDashboardController::class, 'getSettings']);
        Route::patch('admin/settings', [AdminDashboardController::class, 'updateSettings']);
        Route::patch('admin/change-email', [AdminDashboardController::class, 'changeAdminEmail']);
        Route::post('admin/danger/clear-pending', [AdminDashboardController::class, 'clearPendingSketchbooks']);
        Route::post('admin/danger/reset-sessions', [AdminDashboardController::class, 'resetAllSessions']);
        Route::get('admin/search', [AdminDashboardController::class, 'search']);
        Route::get('admin/server-stats', [AdminDashboardController::class, 'serverStats']);
        Route::get('admin/notifications/unread-count', [AdminDashboardController::class, 'notificationUnreadCount']);
        Route::get('admin/notifications', [AdminDashboardController::class, 'notifications']);
        Route::patch('admin/notifications/read-all', [AdminDashboardController::class, 'clearNotifications']);
        Route::patch('admin/notifications/{id}/read', [AdminDashboardController::class, 'markNotificationRead']);
        Route::delete('admin/notifications/{id}', [AdminDashboardController::class, 'deleteNotification']);
        Route::get('admin/technique-tags', [AdminDashboardController::class, 'techniqueTags']);
        Route::get('admin/users', [AdminDashboardController::class, 'users']);
        Route::get('admin/sketchbooks', [AdminDashboardController::class, 'sketchbooks']);
        Route::get('admin/sketchbooks/{id}', [AdminDashboardController::class, 'sketchbookDetail']);
        Route::patch('admin/sketchbooks/{id}/review', [AdminDashboardController::class, 'reviewSketchbook']);
        Route::patch('admin/sketchbooks/{id}/moderate', [AdminDashboardController::class, 'moderateSketchbook']);
        Route::get('admin/reports', [AdminDashboardController::class, 'reports']);
        Route::get('admin/reports/export', [AdminDashboardController::class, 'exportReports']);
        Route::get('admin/marketplace', [AdminDashboardController::class, 'marketplace']);
        Route::get('admin/profile-stats', [AdminDashboardController::class, 'adminStats']);
        Route::get('admin/art-styles', [AdminDashboardController::class, 'artStyles']);
        Route::get('admin/recent-sketchbooks', [AdminDashboardController::class, 'recentSketchbooks']);
        Route::get('admin/payouts', [AdminDashboardController::class, 'payouts']);
        Route::patch('admin/payouts/{id}', [AdminDashboardController::class, 'processPayout']);
        Route::get('admin/ai-queue', [AdminDashboardController::class, 'aiQueue']);
        Route::patch('admin/ai-queue/{id}', [AdminDashboardController::class, 'processAiPage']);
        Route::get('admin/verify-artists', [AdminDashboardController::class, 'verifyArtists']);
        Route::patch('admin/verify-artists/{id}', [AdminDashboardController::class, 'processVerification']);
        Route::get('admin/comments', [AdminDashboardController::class, 'comments']);
        Route::get('admin/comment-reports', [AdminDashboardController::class, 'commentReports']);
        Route::patch('admin/comment-reports/{id}', [AdminDashboardController::class, 'processCommentReport']);
        Route::delete('admin/comments/{id}', [AdminDashboardController::class, 'deleteComment']);
        Route::patch('admin/users/{id}/ban', [AdminDashboardController::class, 'banUser']);
        Route::get('admin/marketplace-fees', [AdminDashboardController::class, 'marketplaceFees']);
    });

    // ── Artist Studio (requires is_artist) ───────────────────────────────────
    Route::middleware('artist')->group(function () {
        Route::get('artist/dashboard/stats', [DashboardController::class, 'stats']);

        Route::get('artist/sales', [SalesController::class, 'index']);
        Route::get('artist/sales/transactions', [SalesController::class, 'transactions']);

        Route::post('artist/support/contact', [SupportController::class, 'contact']);
        Route::post('artist/support', [SupportController::class, 'send']);

        Route::get('artist/search', [SearchController::class, 'search']);

        Route::get('artist/settings', [SettingsController::class, 'index']);
        Route::put('artist/settings/profile', [SettingsController::class, 'updateProfile']);
        Route::put('artist/settings/studio', [SettingsController::class, 'updateStudio']);
        Route::put('artist/settings/socials', [SettingsController::class, 'updateSocials']);
        Route::put('artist/settings/password', [SettingsController::class, 'updatePassword']);
        Route::put('artist/settings/payout', [SettingsController::class, 'updatePayout']);

        Route::post('artist/payouts/request', [PayoutController::class, 'request']);

        Route::get('artist/notifications', [NotificationController::class, 'index']);
        Route::get('artist/notifications/unread-count', [NotificationController::class, 'unreadCount']);
        Route::patch('artist/notifications/read-all', [NotificationController::class, 'markAllAsRead']);
        Route::patch('artist/notifications/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::delete('artist/notifications/{id}', [NotificationController::class, 'destroy']);

        Route::get('artist/sketchbooks/archived', [SketchbookController::class, 'archived']);
        Route::get('artist/sketchbooks', [SketchbookController::class, 'index']);
        Route::post('artist/sketchbooks', [SketchbookController::class, 'store']);
        Route::get('artist/sketchbooks/{id}', [SketchbookController::class, 'show']);
        Route::put('artist/sketchbooks/{id}', [SketchbookController::class, 'update']);
        Route::delete('artist/sketchbooks/{id}', [SketchbookController::class, 'destroy']);
        Route::patch('artist/sketchbooks/{id}/archive', [SketchbookController::class, 'toggleArchive']);

        Route::post('artist/sketchbooks/{sketchbook}/pages', [PageController::class, 'store']);
        Route::patch('artist/sketchbooks/{sketchbook}/pages/reorder', [PageController::class, 'reorder']);
        Route::post('artist/sketchbooks/{sketchbook}/pages/{page}/replace', [PageController::class, 'update']);
        Route::delete('artist/sketchbooks/{sketchbook}/pages/{page}', [PageController::class, 'destroy']);

        Route::post('artist/sketchbooks/{sketchbook}/list', [MarketplaceController::class, 'list']);
        Route::delete('artist/sketchbooks/{sketchbook}/list', [MarketplaceController::class, 'unlist']);

        Route::get('artist/live-sessions', [LiveSessionController::class, 'artistIndex']);
        Route::post('artist/live-sessions', [LiveSessionController::class, 'store']);
        Route::put('artist/live-sessions/{id}', [LiveSessionController::class, 'update'])->whereNumber('id');
        Route::delete('artist/live-sessions/{id}', [LiveSessionController::class, 'destroy'])->whereNumber('id');
        Route::post('artist/live-sessions/{id}/start', [LiveSessionController::class, 'start'])->whereNumber('id');
        Route::post('artist/live-sessions/{id}/end', [LiveSessionController::class, 'end'])->whereNumber('id');

        Route::post('pro/subscribe', [ProController::class, 'subscribe']);
        Route::post('pro/portal', [ProController::class, 'portal']);
    });

    // ── Search (global) ───────────────────────────────────────────────────────
    Route::get('/search', [SearchController::class, 'globalSearch']);

    // ── Follow ──────────────────────────────────────────────────────────
    Route::post('profile/{username}/follow', [ProfileController::class, 'follow']);
    Route::post('/follow/{id}/toggle', [ProfileController::class, 'toggleFollowById']);

    // ── Users / Blocking ────────────────────────────────────────────────────────
    Route::post('users/{id}/block', [ConversationController::class, 'toggleBlock']);
    Route::post('users/{id}/unblock', [ConversationController::class, 'unblock']);

    // ── Likes ──────────────────────────────────────────────────
    Route::post('profile/{username}/sketchbooks/{id}/like', [ProfileController::class, 'likeToggle']);

    // ── Comments ──────────────────────────────────────────────
    Route::post('profile/{username}/sketchbooks/{id}/comments', [CommentController::class, 'store']);
    Route::delete('profile/{username}/sketchbooks/{id}/comments/{commentId}', [CommentController::class, 'destroy']);
        Route::post('profile/{username}/sketchbooks/{id}/comments/{commentId}/like', [CommentController::class, 'toggleLike']);
        Route::post('profile/{username}/sketchbooks/{id}/comments/{commentId}/report', [CommentController::class, 'report']);

    // ── Sketchbooks (public library — any authenticated user) ────────────────
    Route::get('library/recommendations', [SketchbookController::class, 'libraryRecommendations']);
    Route::get('library', [SketchbookController::class, 'library']);
    Route::post('sketchbooks/{id}/like', [SketchbookController::class, 'toggleLike']);

    // ── Custom Lists ─────────────────────────────────────────────────────────
    Route::get('library-lists/saved-status', [LibraryListController::class, 'savedStatus']);
    Route::get('library-lists', [LibraryListController::class, 'index']);
    Route::post('library-lists', [LibraryListController::class, 'store']);
    Route::get('library-lists/{id}', [LibraryListController::class, 'show']);
    Route::post('library-lists/{id}/items', [LibraryListController::class, 'addSketchbook']);
    Route::delete('library-lists/{id}/items/{sketchbookId}', [LibraryListController::class, 'removeSketchbook']);
    Route::delete('library-lists/{id}', [LibraryListController::class, 'destroy']);

    // ── Marketplace (authenticated buyers) ───────────────────────────────────
    Route::get('marketplace/purchases', [MarketplaceController::class, 'myPurchases']);
    Route::post('marketplace/purchases/{purchase}/refresh-token', [MarketplaceController::class, 'refreshDownloadToken']);
    Route::post('marketplace/checkout', [MarketplaceController::class, 'checkout']);
    Route::post('marketplace/{id}/like', [SketchbookController::class, 'toggleLike'])->whereNumber('id');
});
