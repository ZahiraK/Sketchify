<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateDownloadJob;
use App\Models\Like;
use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\User;
use App\Models\Notification;
use Illuminate\Support\Str;
use App\Services\Marketplace\FulfillPurchase;
use App\Support\PlanConfig;
use App\Support\Currency;
use App\Support\PlatformSettings;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class MarketplaceController extends Controller
{
    public function __construct(
        private readonly FulfillPurchase $fulfillPurchase
    ) {}

    // ── BROWSE ────────────────────────────────────────────────────────────────
    public function index(Request $request)
    {
        $query = Sketchbook::with(['user', 'pages'])
            ->where('is_for_sale', true)
            ->where('visibility', 'public')
            ->where('is_archived', false);

        if ($tag = $request->query('tag')) {
            $query->whereJsonContains('technique_tags', $tag);
        }

        if ($license = $request->query('license')) {
            if ($license === 'commercial') {
                $query->whereNotNull('price_commercial');
            } else {
                $query->whereNotNull('price_personal');
            }
        }

        if ($min = $request->query('min_price')) {
            $query->where('price_personal', '>=', (float) $min);
        }
        if ($max = $request->query('max_price')) {
            $query->where('price_personal', '<=', (float) $max);
        }

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhereHas('user', function ($uq) use ($search) {
                        $uq->where('display_name', 'like', "%{$search}%")
                            ->orWhere('username', 'like', "%{$search}%");
                    });
            });
        }

        $sort = $request->query('sort', 'popular');
        match ($sort) {
            'new'        => $query->latest(),
            'price_asc'  => $query->orderBy('price_personal'),
            'price_desc' => $query->orderByDesc('price_personal'),
            default      => $query->orderByDesc('is_marketplace_boosted')
                                  ->orderByDesc('total_sales'),
        };

        $perPage = min((int) $request->query('limit', 16), 48) ?: 16;
        $items = $query->paginate($perPage);

        $viewer = auth('sanctum')->user();
        $ids = $items->pluck('id');

        $likedIds = $viewer && $ids->isNotEmpty()
            ? Like::where('user_id', $viewer->id)
                ->whereIn('sketchbook_id', $ids)
                ->pluck('sketchbook_id')
                ->flip()
            : collect();

        $ownedMap = [];
        if ($viewer && $ids->isNotEmpty()) {
            Purchase::where('buyer_id', $viewer->id)
                ->whereIn('sketchbook_id', $ids)
                ->where('status', 'completed')
                ->get(['sketchbook_id', 'license_type'])
                ->groupBy('sketchbook_id')
                ->each(function ($group, $sketchbookId) use (&$ownedMap) {
                    $ownedMap[$sketchbookId] = $group->pluck('license_type')->all();
                });
        }

        return response()->json([
            'data' => $items->map(fn ($s) => $this->formatListing(
                $s,
                false,
                $ownedMap[$s->id] ?? [],
                $likedIds->has($s->id),
                $viewer && $s->user_id === $viewer->id
            )),
            'meta' => [
                'current_page' => $items->currentPage(),
                'last_page'    => $items->lastPage(),
                'total'        => $items->total(),
            ],
        ]);
    }

    public function trendingTags()
    {
        $sketchbooks = Sketchbook::where('visibility', 'public')
            ->where('is_archived', false)
            ->where('is_for_sale', true)
            ->whereNotNull('technique_tags')
            ->pluck('technique_tags');

        $tagCounts = [];
        foreach ($sketchbooks as $tags) {
            if (is_string($tags)) {
                $decoded = json_decode($tags, true);
                $tags = is_array($decoded) ? $decoded : [];
            }
            if (!is_array($tags)) {
                continue;
            }
            foreach ($tags as $tag) {
                $tag = trim((string) $tag);
                if ($tag !== '') {
                    $canonical = ucfirst(strtolower($tag));
                    $tagCounts[$canonical] = ($tagCounts[$canonical] ?? 0) + 1;
                }
            }
        }

        arsort($tagCounts);

        return response()->json(['tags' => array_keys(array_slice($tagCounts, 0, 12))]);
    }

    public function show(string $username, Sketchbook $sketchbook)
    {
        if (!$sketchbook->is_for_sale
            || $sketchbook->visibility !== 'public'
            || $sketchbook->is_archived) {
            abort(404);
        }

        if ($sketchbook->user->username !== $username) {
            abort(404);
        }

        $sketchbook->load(['user', 'pages']);
        $techniqueTags = $this->normalizeTags($sketchbook->technique_tags);

        $related = Sketchbook::where('is_for_sale', true)
            ->where('visibility', 'public')
            ->where('is_archived', false)
            ->where('id', '!=', $sketchbook->id)
            ->where(function ($q) use ($sketchbook, $techniqueTags) {
                $q->where('user_id', $sketchbook->user_id);
                if (count($techniqueTags) > 0) {
                    foreach ($techniqueTags as $tag) {
                        $q->orWhereJsonContains('technique_tags', $tag);
                    }
                }
            })
            ->with('user')
            ->limit(4)
            ->get()
            ->map(fn ($s) => $this->formatListing($s));

        $viewer = auth('sanctum')->user();
        $ownedLicenses = $viewer
            ? Purchase::ownedLicensesFor($viewer->id, $sketchbook->id)
            : [];

        $ownedPurchases = $viewer && count($ownedLicenses) > 0
            ? Purchase::where('buyer_id', $viewer->id)
                ->where('sketchbook_id', $sketchbook->id)
                ->where('status', 'completed')
                ->get()
                ->map(fn ($p) => [
                    'id'             => $p->id,
                    'license_type'   => $p->license_type,
                    'token_valid'    => $p->isTokenValid(),
                    'download_token' => $p->isTokenValid() ? $p->download_token : null,
                ])
                ->values()
            : [];

        return response()->json([
            'sketchbook'       => $this->formatListing(
                $sketchbook,
                true,
                $ownedLicenses,
                null,
                $viewer && $sketchbook->user_id === $viewer->id
            ),
            'related'          => $related,
            'owned_purchases'  => $ownedPurchases,
        ]);
    }

    public function list(Request $request, Sketchbook $sketchbook)
    {
        $user = $request->user();

        if ($sketchbook->user_id !== $user->id) {
            abort(403);
        }

        if ($sketchbook->pages()->count() < 5) {
            return response()->json([
                'message' => 'A sketchbook needs at least 5 pages to be listed for sale.',
            ], 422);
        }

        if ($sketchbook->visibility !== 'public') {
            return response()->json([
                'message' => 'Only public sketchbooks can be listed on the marketplace.',
            ], 422);
        }

        if ($sketchbook->is_archived) {
            return response()->json([
                'message' => 'Archived sketchbooks cannot be listed for sale.',
            ], 422);
        }

        $listingLimit = PlanConfig::listingLimitFor($user);
        if ($listingLimit !== null && $user->marketplace_listings_count >= $listingLimit && !$sketchbook->is_for_sale) {
            return response()->json([
                'message' => "Free accounts can list up to {$listingLimit} sketchbooks. Upgrade to Pro for unlimited listings.",
                'upgrade' => true,
            ], 403);
        }

        $request->validate([
            'price_personal'          => 'required|numeric|min:0.99|max:9999',
            'price_commercial'        => 'nullable|numeric|min:0.99|max:9999',
            'marketplace_description' => 'nullable|string|max:1500',
        ]);

        if ($request->price_commercial && $request->price_commercial < $request->price_personal) {
            return response()->json([
                'message' => 'Commercial license price must be equal to or higher than personal license price.',
            ], 422);
        }

        $wasListed = $sketchbook->is_for_sale;
        $autoApprove = PlatformSettings::isOn('auto_approve_listings');

        $sketchbook->update([
            'price_personal'          => $request->price_personal,
            'price_commercial'        => $request->price_commercial,
            'marketplace_description' => $request->marketplace_description,
            'is_marketplace_boosted'  => $autoApprove && $user->isPro(),
            'is_for_sale'             => $autoApprove,
            'marketplace_pending'     => !$autoApprove,
        ]);

        if ($autoApprove && !$wasListed) {
            $user->increment('marketplace_listings_count');
            GenerateDownloadJob::dispatch($sketchbook);

            return response()->json([
                'message'    => 'Sketchbook listed on the marketplace.',
                'sketchbook' => $this->formatListing($sketchbook->fresh(['user', 'pages'])),
            ]);
        }

        if (!$autoApprove) {
            if (PlatformSettings::isOn('new_listing_alert')) {
                $admins = User::where('is_admin', true)->get();
                foreach ($admins as $admin) {
                    Notification::create([
                        'user_id' => $admin->id,
                        'type'    => 'pending_review',
                        'data'    => [
                            'sketchbook_id' => $sketchbook->id,
                            'title'         => $sketchbook->title,
                            'message'       => "New marketplace listing pending: \"{$sketchbook->title}\"",
                            'sub'           => '@' . $user->username,
                        ],
                    ]);
                }
            }

            if (PlatformSettings::adminEmailsEnabled() && PlatformSettings::isOn('new_listing_alert')) {
                $this->emailAdmins(
                    'New marketplace listing pending review',
                    "<p>@{$user->username} submitted \"{$sketchbook->title}\" for marketplace review.</p>"
                );
            }

            return response()->json([
                'message'        => 'Listing submitted for admin review. You will be notified when it goes live.',
                'pending_review' => true,
                'sketchbook'     => $this->formatListing($sketchbook->fresh(['user', 'pages'])),
            ]);
        }

        GenerateDownloadJob::dispatch($sketchbook);

        return response()->json([
            'message'    => 'Sketchbook listed on the marketplace.',
            'sketchbook' => $this->formatListing($sketchbook->fresh(['user', 'pages'])),
        ]);
    }

    private function emailAdmins(string $subject, string $html): void
    {
        $emails = User::where('is_admin', true)->whereNotNull('email')->pluck('email');
        foreach ($emails as $email) {
            try {
                \Illuminate\Support\Facades\Mail::html($html, fn ($mail) => $mail->to($email)->subject($subject));
            } catch (\Throwable $e) {
                Log::warning('Admin alert email failed', ['email' => $email, 'error' => $e->getMessage()]);
            }
        }
    }

    public function unlist(Request $request, Sketchbook $sketchbook)
    {
        if ($sketchbook->user_id !== $request->user()->id) {
            abort(403);
        }

        if ($sketchbook->is_for_sale || $sketchbook->marketplace_pending) {
            $sketchbook->update([
                'is_for_sale'         => false,
                'marketplace_pending' => false,
                'is_marketplace_boosted' => false,
            ]);
            $user = $request->user();
            if ($user->marketplace_listings_count > 0) {
                $user->decrement('marketplace_listings_count');
            }
        }

        return response()->json(['message' => 'Listing removed.']);
    }

    public function checkout(Request $request)
    {
        $request->validate([
            'sketchbook_id' => 'required|integer|exists:sketchbooks,id',
            'license_type'  => 'required|in:personal,commercial',
        ]);

        $buyer = $request->user();
        $sketchbook = Sketchbook::with('user')->findOrFail($request->sketchbook_id);

        if ($sketchbook->user_id === $buyer->id) {
            return response()->json(['message' => 'You cannot purchase your own sketchbook.'], 422);
        }

        if (!$sketchbook->is_for_sale) {
            return response()->json(['message' => 'This sketchbook is no longer for sale.'], 422);
        }

        if ($sketchbook->visibility !== 'public' || $sketchbook->is_archived) {
            return response()->json(['message' => 'This sketchbook is not available for purchase.'], 422);
        }

        if (Purchase::buyerOwnsLicense($buyer->id, $sketchbook->id, $request->license_type)) {
            $existing = Purchase::where('buyer_id', $buyer->id)
                ->where('sketchbook_id', $sketchbook->id)
                ->where('license_type', $request->license_type)
                ->where('status', 'completed')
                ->first();

            return response()->json([
                'message'        => 'You already own this license.',
                'download_token' => $existing?->download_token,
            ], 409);
        }

        $price = $request->license_type === 'commercial'
            ? $sketchbook->price_commercial
            : $sketchbook->price_personal;

        if (!$price) {
            return response()->json(['message' => 'License type not available for this sketchbook.'], 422);
        }

        $stripeKey = config('services.stripe.secret');

        if (!$stripeKey || str_starts_with($stripeKey, 'sk_your') || !class_exists(\Stripe\Stripe::class)) {
            Log::warning('Stripe not configured — returning mock checkout URL.');

            return response()->json([
                'checkout_url' => route('marketplace.mock-success', [
                    'sketchbook_id' => $sketchbook->id,
                    'license_type'  => $request->license_type,
                    'buyer_id'      => $buyer->id,
                ]),
                'mock' => true,
            ]);
        }

        \Stripe\Stripe::setApiKey($stripeKey);

        $feePct = FulfillPurchase::feePctFor($sketchbook->user);
        $amountCents = (int) round($price * 100);

        $session = \Stripe\Checkout\Session::create([
            'payment_method_types' => ['card'],
            'mode'                 => 'payment',
            'currency'             => Currency::stripeCode(),
            'line_items'           => [[
                'price_data' => [
                    'currency'     => Currency::stripeCode(),
                    'unit_amount'  => $amountCents,
                    'product_data' => [
                        'name'        => $sketchbook->title . ' — ' . ucfirst($request->license_type) . ' License',
                        'description' => "By {$sketchbook->user->display_name}. {$sketchbook->pages()->count()} pages.",
                    ],
                ],
                'quantity' => 1,
            ]],
            'customer_email' => $buyer->email,
            'metadata'       => [
                'sketchbook_id' => $sketchbook->id,
                'buyer_id'      => $buyer->id,
                'artist_id'     => $sketchbook->user_id,
                'license_type'  => $request->license_type,
                'price'         => $price,
                'fee_pct'       => $feePct,
            ],
            'success_url' => config('app.frontend_url') . '/marketplace/purchase/success?session_id={CHECKOUT_SESSION_ID}',
            'cancel_url'  => config('app.frontend_url') . '/marketplace/' . $sketchbook->user->username . '/' . $sketchbook->id,
        ]);

        return response()->json(['checkout_url' => $session->url]);
    }

    public function webhook(Request $request)
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $secret = config('services.stripe.webhook_secret');

        if (!class_exists(\Stripe\Webhook::class)) {
            return response()->json(['error' => 'Stripe SDK not installed'], 503);
        }

        try {
            $event = \Stripe\Webhook::constructEvent($payload, $sigHeader, $secret);
        } catch (\Exception $e) {
            Log::warning('Stripe webhook signature mismatch', ['error' => $e->getMessage()]);

            return response()->json(['error' => 'Invalid signature'], 400);
        }

        if ($event->type === 'checkout.session.completed') {
            $session = $event->data->object;
            $meta = $session->metadata;

            if (isset($meta->user_id)) {
                $proUser = User::find($meta->user_id);
                if ($proUser) {
                    PlanConfig::applyProPlan($proUser);
                }
            } elseif (isset($meta->sketchbook_id)) {
                $this->fulfillPurchase->fulfill([
                    'buyer_id'          => (int) $meta->buyer_id,
                    'sketchbook_id'     => (int) $meta->sketchbook_id,
                    'artist_id'         => (int) $meta->artist_id,
                    'license_type'      => $meta->license_type,
                    'price'             => (float) $meta->price,
                    'stripe_payment_id' => $session->payment_intent,
                    'stripe_session_id' => $session->id,
                ]);
            }
        }

        if ($event->type === 'charge.refunded') {
            $paymentIntent = $event->data->object->payment_intent ?? null;
            if ($paymentIntent) {
                Purchase::where('stripe_payment_id', $paymentIntent)
                    ->where('status', 'completed')
                    ->update([
                        'status'          => 'refunded',
                        'download_token'  => null,
                        'token_expires_at'=> now(),
                    ]);
            }
        }

        if ($event->type === 'customer.subscription.deleted') {
            $customerId = $event->data->object->customer ?? null;
            if ($customerId) {
                User::where('stripe_customer_id', $customerId)
                    ->get()
                    ->each(fn (User $user) => PlanConfig::applyFreePlan($user));
            }
        }

        return response()->json(['received' => true]);
    }

    public function download(Request $request, string $token)
    {
        $purchase = Purchase::where('download_token', $token)->firstOrFail();

        if ($purchase->status === 'refunded') {
            return response()->json(['message' => 'This purchase has been refunded.'], 403);
        }

        if (!$purchase->isTokenValid()) {
            return response()->json([
                'message'     => 'This download link has expired.',
                'expired'     => true,
                'purchase_id' => $purchase->id,
            ], 410);
        }

        $format = $request->query('format', 'pdf');
        if (!in_array($format, ['pdf', 'zip', 'license'], true)) {
            $format = 'pdf';
        }

        $disk = 'local';
        $sketchbook = $purchase->sketchbook;

        if ($format === 'license') {
            $filePath = GenerateDownloadJob::licenseRelativePath($purchase);

            if (!GenerateDownloadJob::licenseExists($purchase)) {
                GenerateDownloadJob::dispatchSync($purchase);

                if (!GenerateDownloadJob::licenseExists($purchase)) {
                    return response()->json([
                        'message' => 'License certificate is still being prepared. Please try again in a moment.',
                        'retry'   => true,
                    ], 202);
                }
            }

            $purchase->updateQuietly(['downloaded_at' => $purchase->downloaded_at ?? now()]);
            $fileName = Str::slug($sketchbook->title) . '-license-' . $purchase->license_type . '.pdf';

            return Storage::disk($disk)->download($filePath, $fileName);
        }

        $basePath = "downloads/{$purchase->sketchbook_id}";
        $filePath = "{$basePath}/{$format}." . ($format === 'pdf' ? 'pdf' : 'zip');

        if (!Storage::disk($disk)->exists($filePath) || ($format === 'pdf' && !GenerateDownloadJob::isValidPdfFile(Storage::disk($disk)->path($filePath)))) {
            GenerateDownloadJob::dispatchSync($purchase);

            if (!Storage::disk($disk)->exists($filePath) || ($format === 'pdf' && !GenerateDownloadJob::isValidPdfFile(Storage::disk($disk)->path($filePath)))) {
                return response()->json([
                    'message' => 'Download is still being prepared. Please try again in a moment.',
                    'retry'   => true,
                ], 202);
            }
        }

        $purchase->updateQuietly(['downloaded_at' => $purchase->downloaded_at ?? now()]);
        $fileName = Str::slug($sketchbook->title) . '-' . $purchase->license_type . '.' . ($format === 'pdf' ? 'pdf' : 'zip');

        return Storage::disk($disk)->download($filePath, $fileName);
    }

    public function refreshDownloadToken(Request $request, Purchase $purchase)
    {
        if ($purchase->buyer_id !== $request->user()->id) {
            abort(403);
        }

        if ($purchase->status !== 'completed') {
            return response()->json(['message' => 'Purchase is not eligible for download.'], 422);
        }

        $purchase->update([
            'download_token'   => Str::random(64),
            'token_expires_at' => now()->addHours(72),
        ]);

        return response()->json([
            'download_token'   => $purchase->download_token,
            'token_expires_at' => $purchase->token_expires_at,
        ]);
    }

    public function purchaseBySession(Request $request)
    {
        $request->validate(['session_id' => 'required|string']);

        $purchase = Purchase::where('stripe_session_id', $request->session_id)
            ->where('buyer_id', $request->user()->id)
            ->with(['sketchbook.user'])
            ->first();

        if (!$purchase) {
            return response()->json(['message' => 'Purchase not found yet.'], 404);
        }

        return response()->json($this->formatPurchase($purchase));
    }

    public function myPurchases(Request $request)
    {
        if ($request->filled('session_id')) {
            return $this->purchaseBySession($request);
        }

        $purchases = Purchase::where('buyer_id', $request->user()->id)
            ->with(['sketchbook.user'])
            ->latest()
            ->paginate(12);

        return response()->json([
            'data' => $purchases->map(fn ($p) => $this->formatPurchase($p)),
            'meta' => [
                'current_page' => $purchases->currentPage(),
                'last_page'    => $purchases->lastPage(),
                'total'        => $purchases->total(),
            ],
        ]);
    }

    private function formatPurchase(Purchase $p): array
    {
        return [
            'id'               => $p->id,
            'license_type'     => $p->license_type,
            'amount_paid'      => $p->amount_paid,
            'currency'         => $p->currency,
            'status'           => $p->status,
            'downloaded_at'    => $p->downloaded_at,
            'token_valid'      => $p->isTokenValid(),
            'download_token'   => $p->isTokenValid() ? $p->download_token : null,
            'token_expires_at' => $p->token_expires_at,
            'stripe_session_id'=> $p->stripe_session_id,
            'license_available'=> $p->status === 'completed',
            'created_at'       => $p->created_at->diffForHumans(),
            'sketchbook'       => [
                'id'     => $p->sketchbook->id,
                'title'  => $p->sketchbook->title,
                'pages'  => $p->sketchbook->pages()->count(),
                'cover'  => $this->absoluteUrl($p->sketchbook->cover_image_url),
                'artist' => $p->sketchbook->user->display_name ?? $p->sketchbook->user->username,
                'artist_username' => $p->sketchbook->user->username,
            ],
        ];
    }

    private function formatListing(
        Sketchbook $s,
        bool $full = false,
        array $ownedLicenses = [],
        ?bool $isLiked = null,
        ?bool $isOwnListing = null
    ): array {
        $cover = $this->absoluteUrl($s->cover_image_url);
        $description = trim($s->marketplace_description ?: $s->description ?: '');

        $base = [
            'id'                 => $s->id,
            'title'              => $s->title,
            'description'        => $description !== '' ? Str::limit($description, 120) : null,
            'cover'              => $cover,
            'cover_color'        => $s->cover_color,
            'price_personal'     => $s->price_personal,
            'price_commercial'   => $s->price_commercial,
            'total_sales'        => $s->total_sales,
            'likes_count'        => $s->likes_count,
            'is_liked'           => $isLiked,
            'is_own_listing'     => $isOwnListing ?? false,
            'is_boosted'         => (bool) $s->is_marketplace_boosted,
            'technique_tags'     => $this->normalizeTags($s->technique_tags),
            'page_count'         => $s->relationLoaded('pages') ? $s->pages->count() : $s->pages()->count(),
            'owned_licenses'     => array_values($ownedLicenses),
            'artist'             => [
                'username'      => $s->user->username,
                'display_name'  => $s->user->display_name ?? $s->user->username,
                'avatar'        => $s->user->avatar_url,
                'plan'          => $s->user->isPro() ? 'pro' : 'free',
            ],
        ];

        if ($full) {
            $base['description']             = $s->description;
            $base['marketplace_description'] = $s->marketplace_description;
            $base['category']                = $s->category;
            $base['pages']                   = $s->pages->map(fn ($p) => [
                'thumbnail' => $p->image_url_thumbnail ?? $p->image_url_original,
            ])->take(6);
        }

        return $base;
    }

    /** @return list<string> */
    private function normalizeTags(mixed $tags): array
    {
        if (is_array($tags)) {
            return array_values(array_filter(array_map('strval', $tags)));
        }

        if (is_string($tags) && $tags !== '') {
            $decoded = json_decode($tags, true);
            if (is_array($decoded)) {
                return array_values(array_filter(array_map('strval', $decoded)));
            }

            return [$tags];
        }

        return [];
    }

    private function absoluteUrl(?string $url): ?string
    {
        if (!$url) {
            return null;
        }

        if (str_starts_with($url, 'http')) {
            return $url;
        }

        return rtrim(config('app.url'), '/') . $url;
    }
}
