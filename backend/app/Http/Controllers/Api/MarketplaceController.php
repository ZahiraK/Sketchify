<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateDownloadJob;
use App\Models\Purchase;
use App\Models\Sketchbook;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class MarketplaceController extends Controller
{
    // ── BROWSE ────────────────────────────────────────────────────────────────
    /**
     * GET /api/marketplace
     * Public listing of all for-sale sketchbooks.
     */
    public function index(Request $request)
    {
        $query = Sketchbook::with(['user', 'pages'])
            ->where('is_for_sale', true)
            ->where('visibility', 'public');

        // Filter by technique tag
        if ($tag = $request->query('tag')) {
            $query->whereJsonContains('technique_tags', $tag);
        }

        // Filter by license type available
        if ($license = $request->query('license')) {
            if ($license === 'commercial') {
                $query->whereNotNull('price_commercial');
            } else {
                $query->whereNotNull('price_personal');
            }
        }

        // Filter by price range (USD)
        if ($min = $request->query('min_price')) {
            $query->where('price_personal', '>=', (float) $min);
        }
        if ($max = $request->query('max_price')) {
            $query->where('price_personal', '<=', (float) $max);
        }

        // Search by title
        if ($search = $request->query('search')) {
            $query->where('title', 'like', "%{$search}%");
        }

        // Sort
        $sort = $request->query('sort', 'popular');
        match ($sort) {
            'new'        => $query->latest(),
            'price_asc'  => $query->orderBy('price_personal'),
            'price_desc' => $query->orderByDesc('price_personal'),
            default      => $query->orderByDesc('is_marketplace_boosted')
                                  ->orderByDesc('total_sales'),
        };

        $items = $query->paginate(16);

        return response()->json([
            'data' => $items->map(fn($s) => $this->formatListing($s)),
            'meta' => [
                'current_page' => $items->currentPage(),
                 'last_page'    => $items->lastPage(),
                'total'        => $items->total(),
            ],
        ]);
    }

    // ── TRENDING TAGS ─────────────────────────────────────────────────────────
    /**
     * GET /api/marketplace/tags
     * Returns the most-used technique_tags across all for-sale sketchbooks.
     */
    public function trendingTags()
    {
        $sketchbooks = Sketchbook::where('is_for_sale', true)
            ->where('visibility', 'public')
            ->whereNotNull('technique_tags')
            ->pluck('technique_tags');

        $tagCounts = [];
        foreach ($sketchbooks as $tags) {
            $tags = is_array($tags) ? $tags : json_decode($tags, true) ?? [];
            foreach ($tags as $tag) {
                $tag = trim($tag);
                if ($tag !== '') {
                    $tagCounts[$tag] = ($tagCounts[$tag] ?? 0) + 1;
                }
            }
        }

        arsort($tagCounts);
        $topTags = array_keys(array_slice($tagCounts, 0, 12));

        return response()->json(['tags' => $topTags]);
    }

    // ── SHOW ─────────────────────────────────────────────────────────────────
    /**
     * GET /api/marketplace/{username}/{sketchbook}
     * Single listing detail (public).
     */
    public function show(string $username, Sketchbook $sketchbook)
    {
        if (!$sketchbook->is_for_sale || $sketchbook->visibility !== 'public') {
            abort(404);
        }

        $sketchbook->load(['user', 'pages']);

        // Related: same artist or same technique tag, for-sale only
        $related = Sketchbook::where('is_for_sale', true)
            ->where('id', '!=', $sketchbook->id)
            ->where(function ($q) use ($sketchbook) {
                $q->where('user_id', $sketchbook->user_id);
                if (count($sketchbook->technique_tags ?? []) > 0) {
                    foreach ($sketchbook->technique_tags as $tag) {
                        $q->orWhereJsonContains('technique_tags', $tag);
                    }
                }
            })
            ->with('user')
            ->limit(4)
            ->get()
            ->map(fn($s) => $this->formatListing($s));

        return response()->json([
            'sketchbook' => $this->formatListing($sketchbook, true),
            'related'    => $related,
        ]);
    }

    // ── LIST / UNLIST ─────────────────────────────────────────────────────────
    /**
     * POST /api/artist/sketchbooks/{sketchbook}/list
     * Artist lists own sketchbook for sale.
     */
    public function list(Request $request, Sketchbook $sketchbook)
    {
        $user = $request->user();

        // Ownership check
        if ($sketchbook->user_id !== $user->id) {
            abort(403);
        }

        // Minimum pages guard
        if ($sketchbook->pages()->count() < 5) {
            return response()->json([
                'message' => 'A sketchbook needs at least 5 pages to be listed for sale.',
            ], 422);
        }

        // Free plan listing limit
        if ($user->plan === 'free' && $user->marketplace_listings_count >= 2 && !$sketchbook->is_for_sale) {
            return response()->json([
                'message' => 'Free accounts can list up to 2 sketchbooks. Upgrade to Pro for unlimited listings.',
                'upgrade' => true,
            ], 403);
        }

        $request->validate([
            'price_personal'          => 'required|numeric|min:0.99|max:9999',
            'price_commercial'        => 'nullable|numeric|min:0.99|max:9999',
            'marketplace_description' => 'nullable|string|max:1500',
        ]);

        // Validate commercial >= personal
        if ($request->price_commercial && $request->price_commercial < $request->price_personal) {
            return response()->json([
                'message' => 'Commercial license price must be equal to or higher than personal license price.',
            ], 422);
        }

        $wasListed = $sketchbook->is_for_sale;

        $sketchbook->update([
            'is_for_sale'             => true,
            'price_personal'          => $request->price_personal,
            'price_commercial'        => $request->price_commercial,
            'marketplace_description' => $request->marketplace_description,
            'is_marketplace_boosted'  => $user->plan === 'pro',
        ]);

        // Increment listing counter if newly listed
        if (!$wasListed) {
            $user->increment('marketplace_listings_count');
        }

        // Queue PDF + ZIP generation in background
        GenerateDownloadJob::dispatch($sketchbook);

        return response()->json([
            'message'    => 'Sketchbook listed on the marketplace.',
            'sketchbook' => $this->formatListing($sketchbook),
        ]);
    }

    /**
     * DELETE /api/artist/sketchbooks/{sketchbook}/list
     * Artist removes own listing.
     */
    public function unlist(Request $request, Sketchbook $sketchbook)
    {
        if ($sketchbook->user_id !== $request->user()->id) abort(403);

        if ($sketchbook->is_for_sale) {
            $sketchbook->update([
                'is_for_sale'            => false,
                'is_marketplace_boosted' => false,
            ]);
            $request->user()->decrement('marketplace_listings_count');
        }

        return response()->json(['message' => 'Listing removed.']);
    }

    // ── CHECKOUT ──────────────────────────────────────────────────────────────
    /**
     * POST /api/marketplace/checkout
     * Creates a Stripe Checkout Session and returns its URL.
     */
    public function checkout(Request $request)
    {
        $request->validate([
            'sketchbook_id' => 'required|integer|exists:sketchbooks,id',
            'license_type'  => 'required|in:personal,commercial',
        ]);

        $buyer      = $request->user();
        $sketchbook = Sketchbook::with('user')->findOrFail($request->sketchbook_id);

        if (!$sketchbook->is_for_sale) {
            return response()->json(['message' => 'This sketchbook is no longer for sale.'], 422);
        }

        // Prevent re-purchase of same license
        $existing = Purchase::where('buyer_id', $buyer->id)
            ->where('sketchbook_id', $sketchbook->id)
            ->where('license_type', $request->license_type)
            ->where('status', 'completed')
            ->first();

        if ($existing) {
            return response()->json([
                'message'        => 'You already own this license.',
                'download_token' => $existing->download_token,
            ], 409);
        }

        $price = $request->license_type === 'commercial'
            ? $sketchbook->price_commercial
            : $sketchbook->price_personal;

        if (!$price) {
            return response()->json(['message' => 'License type not available for this sketchbook.'], 422);
        }

        // ── Stripe Checkout Session ───────────────────────────────────────────
        $stripeKey = config('services.stripe.secret');

        if (!$stripeKey || str_starts_with($stripeKey, 'sk_your')) {
            // Return mock checkout URL for development when Stripe is not configured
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

        $feePct      = $sketchbook->user->plan === 'pro' ? 15 : 20;
        $amountCents = (int) round($price * 100);

        $session = \Stripe\Checkout\Session::create([
            'payment_method_types' => ['card'],
            'mode'                 => 'payment',
            'currency'             => 'usd',
            'line_items'           => [[
                'price_data' => [
                    'currency'     => 'usd',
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

    // ── STRIPE WEBHOOK ────────────────────────────────────────────────────────
    /**
     * POST /api/marketplace/webhook
     * Receives Stripe events (no auth middleware).
     */
    public function webhook(Request $request)
    {
        $payload   = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');
        $secret    = config('services.stripe.webhook_secret');

        try {
            $event = \Stripe\Webhook::constructEvent($payload, $sigHeader, $secret);
        } catch (\Exception $e) {
            Log::warning('Stripe webhook signature mismatch', ['error' => $e->getMessage()]);
            return response()->json(['error' => 'Invalid signature'], 400);
        }

        if ($event->type === 'checkout.session.completed') {
            $session = $event->data->object;
            $meta    = $session->metadata;

            $feePct      = (int) $meta->fee_pct;
            $price       = (float) $meta->price;
            $artistShare = round($price * (1 - $feePct / 100), 2);

            $purchase = Purchase::create([
                'buyer_id'        => $meta->buyer_id,
                'sketchbook_id'   => $meta->sketchbook_id,
                'artist_id'       => $meta->artist_id,
                'license_type'    => $meta->license_type,
                'amount_paid'     => $price,
                'currency'        => 'usd',
                'platform_fee_pct'=> $feePct,
                'artist_share'    => $artistShare,
                'stripe_payment_id'=> $session->payment_intent,
                'stripe_session_id'=> $session->id,
                'download_token'  => Str::random(64),
                'token_expires_at'=> now()->addHours(72),
                'status'          => 'completed',
            ]);

            // Increment sales counter
            Sketchbook::where('id', $meta->sketchbook_id)->increment('total_sales');

            // Queue download generation + emails
            GenerateDownloadJob::dispatch($purchase);
        }

        return response()->json(['received' => true]);
    }

    // ── DOWNLOAD ─────────────────────────────────────────────────────────────
    /**
     * GET /api/download/{token}?format=pdf|zip
     * Streams the purchased file to the buyer.
     */
    public function download(Request $request, string $token)
    {
        $purchase = Purchase::where('download_token', $token)->firstOrFail();

        if (!$purchase->isTokenValid()) {
            return response()->json([
                'message'     => 'This download link has expired.',
                'expired'     => true,
                'purchase_id' => $purchase->id,
            ], 410);
        }

        $format   = in_array($request->query('format'), ['pdf', 'zip']) ? $request->query('format') : 'pdf';
        $disk     = 'local'; // private disk
        $basePath = "downloads/{$purchase->sketchbook_id}";
        $filePath = "{$basePath}/{$format}." . ($format === 'pdf' ? 'pdf' : 'zip');

        if (!Storage::disk($disk)->exists($filePath)) {
            // File not yet generated — trigger synchronous generation
            // (should normally be pre-generated; this is a fallback)
            return response()->json(['message' => 'Download is still being prepared. Please try again in a moment.'], 202);
        }

        $purchase->updateQuietly(['downloaded_at' => $purchase->downloaded_at ?? now()]);

        $sketchbook = $purchase->sketchbook;
        $fileName   = Str::slug($sketchbook->title) . '-' . $purchase->license_type . '.' . ($format === 'pdf' ? 'pdf' : 'zip');

        return Storage::disk($disk)->download($filePath, $fileName);
    }

    // ── MY PURCHASES ─────────────────────────────────────────────────────────
    /**
     * GET /api/marketplace/purchases
     * Returns the authenticated user's purchase history.
     */
    public function myPurchases(Request $request)
    {
        $purchases = Purchase::where('buyer_id', $request->user()->id)
            ->with(['sketchbook.user'])
            ->latest()
            ->paginate(12);

        return response()->json([
            'data' => $purchases->map(fn($p) => [
                'id'              => $p->id,
                'license_type'    => $p->license_type,
                'amount_paid'     => $p->amount_paid,
                'currency'        => $p->currency,
                'status'          => $p->status,
                'downloaded_at'   => $p->downloaded_at,
                'token_valid'     => $p->isTokenValid(),
                'download_token'  => $p->isTokenValid() ? $p->download_token : null,
                'token_expires_at'=> $p->token_expires_at,
                'created_at'      => $p->created_at->diffForHumans(),
                'sketchbook'      => [
                    'id'     => $p->sketchbook->id,
                    'title'  => $p->sketchbook->title,
                    'pages'  => $p->sketchbook->pages()->count(),
                    'cover'  => $p->sketchbook->cover_image_url,
                    'artist' => $p->sketchbook->user->display_name ?? $p->sketchbook->user->username,
                ],
            ]),
            'meta' => [
                'current_page' => $purchases->currentPage(),
                'last_page'    => $purchases->lastPage(),
                'total'        => $purchases->total(),
            ],
        ]);
    }

    // ── FORMAT HELPER ─────────────────────────────────────────────────────────
    private function formatListing(Sketchbook $s, bool $full = false): array
    {
        $cover = $s->cover_image_url
            ? (str_starts_with($s->cover_image_url, 'http') ? $s->cover_image_url : "http://127.0.0.1:8000{$s->cover_image_url}")
            : null;

        $base = [
            'id'                 => $s->id,
            'title'              => $s->title,
            'cover'              => $cover,
            'cover_color'        => $s->cover_color,
            'price_personal'     => $s->price_personal,
            'price_commercial'   => $s->price_commercial,
            'total_sales'        => $s->total_sales,
            'likes_count'        => $s->likes_count,
            'is_boosted'         => $s->is_marketplace_boosted,
            'technique_tags'     => $s->technique_tags ?? [],
            'page_count'         => $s->relationLoaded('pages') ? $s->pages->count() : $s->pages()->count(),
            'artist'             => [
                'username'      => $s->user->username,
                'display_name'  => $s->user->display_name ?? $s->user->username,
                'avatar'        => $s->user->avatar_url,
                'plan'          => $s->user->plan,
            ],
        ];

        if ($full) {
            $base['description']             = $s->description;
            $base['marketplace_description'] = $s->marketplace_description;
            $base['category']                = $s->category;
            $base['pages']                   = $s->pages->map(fn($p) => [
                'thumbnail' => $p->image_url_thumbnail ?? $p->image_url_original,
            ])->take(6); // preview pages only
        }

        return $base;
    }
}
