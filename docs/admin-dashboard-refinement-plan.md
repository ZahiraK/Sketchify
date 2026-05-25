# Sketchify Admin Dashboard — Full Refinement Plan

> UI/UX and product audit aligned with Sketchify platform logic.  
> Status: after Purchase/marketplace alignment (no code in this doc — planning only).

---

## Sketchify # Admin Dashboard Refinement & Style Alignment

This plan covers resolving critical errors and aligning the Admin Dashboard with the User Dashboard's responsive design and premium aesthetic.

## User Review Required

> [!IMPORTANT]
> The primary color will be updated from `#6366F1` to `#6f63ff` to match the user dashboard.
> Mobile navigation will be introduced via a hamburger menu and a sliding drawer.

## Proposed Changes

### [Layout & Styling] Unification

#### [MODIFY] [AdminLayout.jsx](file:///c:/Users/lenovo/OneDrive/Desktop/Zahira/Sketchify/frontend/src/components/admin/AdminLayout.jsx)
- Implement state to manage mobile sidebar visibility.
- Remove fixed `ml-64` on mobile; use conditional classes.
- Wrap sidebar in a mobile-friendly drawer.

#### [MODIFY] [AdminSidebar.jsx](file:///c:/Users/lenovo/OneDrive/Desktop/Zahira/Sketchify/frontend/src/components/admin/AdminSidebar.jsx)
- Update primary color to `#6f63ff`.
- Modernize branding and typography.
- Add close button for mobile view.

#### [MODIFY] [AdminTopbar.jsx](file:///c:/Users/lenovo/OneDrive/Desktop/Zahira/Sketchify/frontend/src/components/admin/AdminTopbar.jsx)
- Add hamburger menu button for mobile.
- Update notifications and profile layout to be responsive.

### [Pages] Responsive Adjustments

#### [MODIFY] [AdminDashboard.jsx](file:///c:/Users/lenovo/OneDrive/Desktop/Zahira/Sketchify/frontend/src/pages/admin/AdminDashboard.jsx)
- Ensure all grid layouts are mobile-first (`grid-cols-1 md:grid-cols-2...`).
- Apply the `#6f63ff` color token.
- Standardize card roundedness to match `UserLanding` (approx 22px).

#### [MODIFY] [All Admin Pages]
- Sweep through pages to ensure tables are horizontally scrollable on mobile.
- Unify card styles and color tokens.

## Verification Plan

### Automated Tests
- `npm run dev` to verify builds.
- Use Browser tools to check mobile responsiveness (diminsions 390x844).

### Manual Verification
- Test sidebar toggle on mobile view.
- Verify color consistency between Admin and User dashboards.
- check all tables for horizontal overflow handling.

---

## Sketchify logic the admin must follow

Use this as the rulebook for every admin page:

| Rule | Meaning for admin |
|------|-------------------|
| **Reading is free** | Public sketchbooks are readable online without paywall |
| **Purchase = download + license** | Buyers pay for PDF/ZIP + personal/commercial license, not page unlock |
| **`Purchase` is truth** | All sales/revenue/fees should come from purchases, not legacy transactions |
| **Dual pricing** | Listings use `price_personal` + `price_commercial` |
| **Fee tiers** | Pro (`premium`) = 15%, free artists = 20% |
| **Listing flow** | Artists list via sketchbook overview; `is_for_sale` = live listing |
| **Buyer library** | Purchases live under **Library → Purchases**, not main nav |
| **Artist seller hub** | Artists manage listings at `/artist/marketplace` (My Listings) |
| **`review_status`** | Exists in DB/admin UI, but **not yet connected** to publish/list/checkout |

---

## 0. Global shell (all pages)

### What’s wrong today

- No shared **AdminLayout** — every page repeats sidebar + `ml-64`
- Sidebar only shows **6 links**, but there are **12 admin pages**
- Hidden pages: Payouts, AI Queue, Verify Artists, Comments, Marketplace Fees, Profile
- Only `/admin` checks `is_admin`; subpages don’t
- No backend **admin middleware** on API routes
- Search + notifications only on main dashboard
- Color token mismatch: admin uses `#6366F1`, main app uses `#6f63ff`
- No mobile/collapsed sidebar
- No global logout except via Profile
- Several actions still **toast-only** (Settings, ban/warn, payout approve)

### What to do

**Add**

- `AdminLayout` with sidebar, topbar, auth guard, logout
- Sidebar grouped navigation with badge counts
- Shared empty/loading/error states
- Admin-only API middleware (`is_admin`)

**Fix**

- Match Sketchify design tokens and typography
- Put badge counts on: Pending reviews, Failed AI, Unverified artists, Pending payouts

**Remove**

- Duplicate layout code from every page

**Refine — sidebar structure**

- **Overview:** Dashboard
- **Marketplace:** Listings, Sales, Fees, Payouts
- **Content:** Sketchbooks, AI Queue, Comments
- **People:** Users, Verify Artists
- **System:** Settings, Profile

---

## 1. `/admin` — Dashboard (main overview)

### Purpose

One-screen health check: users, moderation queue, live listings, purchase revenue.

### What’s good now

- Uses purchase revenue for monthly sales card
- Shows live listings + total purchases in user state
- Recent activity includes purchase notifications with license type
- Quick actions partially updated (“View Sales”, “Review Listings”)

### What’s still wrong

- **“Pending reviews”** is a top KPI, but approving/rejecting doesn’t affect the platform yet — misleading priority
- **Server performance** modal is DevOps, not Sketchify business ops
- Recent sketchbooks mix **all public books** with moderation — not clearly “needs action”
- Notification bell unread count = pending reviews only — ignores failed AI, new purchases needing support, etc.
- Growth % badges may be meaningless with low/seed data
- “Review” button on every quick action row is generic/confusing
- No link to **artist seller hub** context or public marketplace browse

### Add

- **Action queue** widget (not just stats):
  - Pending sketchbook reviews
  - Failed AI pages
  - Unverified artists
  - Artists with payout balance
- **Recent purchases** strip (buyer, book, license, amount)
- **Live listings count** as its own KPI card (not buried in user state)
- Short platform reminder: “Reading free · Purchase = download + license”

### Remove / defer

- Server performance button (move to Settings → System, low priority)
- Generic growth % if not statistically useful

### Fix

- Recent sketchbook list should prioritize **pending review** or **newly listed**, not just recently updated public books
- Notification click for purchases should go to **Sales** with filter/context
- Rename “Pending uploads” → **“Pending reviews”** everywhere

### Refine — KPI cards

1. Total users
2. Live listings
3. Pending reviews
4. Purchases this month (MAD)

---

## 2. `/admin/marketplace` — Marketplace Listings

### Purpose

Admin view of everything **currently listed for sale** (`is_for_sale = true`).

### What’s good now

- Filters listed books only
- Shows personal + commercial prices
- Shows review status, visibility, boosted, sales count
- Revenue summary from purchases

### What’s still wrong

- No row actions (view listing, unlist, open sketchbook detail, open public storefront)
- No filter for **review status**, **boosted**, **Pro artist**
- Route still named `/admin/marketplace` but sidebar says “Marketplace” — could confuse with public `/marketplace`
- Doesn’t show **marketplace description** or listing eligibility (public, not archived, has pages)
- Doesn’t distinguish “listed but never sold” vs active sellers
- No connection to artist **My Listings** workflow

### Add

- Columns: **Eligible?** (public + not archived + has pages + prices set)
- Filters: review status, boosted, price range, artist plan
- Row actions:
  - View public listing
  - Admin sketchbook detail
  - Force unlist
  - Approve/reject listing moderation
- Tab: **All listings | Pending review | Boosted**

### Remove

- Any remaining single-price assumptions in filters/labels

### Fix

- Page title: **“Listings”** (not generic Marketplace)
- Subtitle already good — keep the “reading free, purchase = download” note

### Refine

- Sort options: by sales, recently listed, pending review, price

---

## 3. `/admin/reports` — Sales (Purchases ledger)

### Purpose

Full audit trail of marketplace **purchases**.

### What’s good now

- Renamed UI to Sales
- Uses purchase data with license, platform fee, download status
- CSV export includes license + fee %

### What’s still wrong

- URL still `/admin/reports` — should be `/admin/sales` for clarity
- No purchase detail drawer/modal
- No date range filter
- No filter by artist, sketchbook, license type
- “Download ready / Expired” shown but admin can’t **refresh token** from here
- Refund/failed status filters exist but refund flow may not be fully implemented in platform
- No link to buyer’s Library → Purchases experience

### Add

- Filters: date range, artist, buyer, license, sketchbook
- Row actions:
  - View purchase detail
  - Refresh download token (reuse marketplace buyer endpoint)
  - Open sketchbook listing
- Summary split: **personal vs commercial** purchase counts/revenue
- Optional: fulfillment status (download job queued/generated)

### Remove

- “Reports” naming entirely (page title, route, export naming is mostly fixed)

### Fix

- Align status values with real `Purchase.status` lifecycle
- Show **platform fee MAD** and **fee %** consistently

### Refine

- Rename route to `/admin/sales`
- Add subtitle: “Each row = one paid download license”

---

## 4. `/admin/sketchbooks` — Sketchbooks moderation

### Purpose

Moderate uploaded sketchbooks and separate **content review** from **marketplace listing**.

### What’s good now

- Review status filters + approve/reject inline
- Shows for-sale badge and dual pricing (P/C)
- Search, technique, price filters

### What’s still wrong

- **Biggest platform gap:** approve/reject only updates `review_status` — does NOT:
  - block listing
  - hide from browse
  - notify artist
  - affect checkout
- Treats portfolio sketchbooks and marketplace listings as one queue
- No visibility/archived/category filters
- No AI completion status (all pages processed?)
- Price filter logic is loose (matches any of personal/commercial/legacy price)

### Add

- Tabs:
  - **All**
  - **Pending review**
  - **Listed for sale**
  - **Rejected**
- Columns: visibility, archived, pages count, AI status summary
- Filters: for sale only, visibility, archived, category
- Bulk actions: approve/reject selected
- Clear labels:
  - **Content moderation** (`review_status`)
  - **Marketplace listing** (`is_for_sale`) — separate concepts

### Remove

- Implied idea that “approved = featured in marketplace”

### Fix

- When rejecting, require **rejection reason** (stored + sent to artist)
- When approving a listed book, optionally auto-set review_status on list submission only

### Refine — decide platform rule

- **Option A:** review required before `is_for_sale` goes live
- **Option B:** review is post-publish moderation only
- Admin UI should reflect whichever you choose

---

## 5. `/admin/sketchbooks/:id` — Sketchbook detail

### Purpose

Deep review of one sketchbook: content, listing, purchases.

### What’s good now

- Page grid with AI badges
- Marketplace listing panel with dual prices + purchase stats
- Review approve/reject/reset
- Note that reading is free, purchase is download

### What’s still wrong

- No link to **public reader** or **public listing**
- No rejection reason field
- Approve/reject still has no platform effect
- No admin actions: unlist, archive, disable comments
- No per-book purchase table (only summary counts)
- Doesn’t show listing eligibility blockers (private, archived, missing prices/pages)

### Add

- Links: View reader, View listing, Artist profile
- **Listing eligibility checklist** (public, not archived, prices set, pages exist, AI complete)
- **Purchases for this book** mini-table
- Moderation notes / rejection reason
- Admin actions: unlist, disable comments, suspend artist

### Remove

- “Reset to pending” as prominent action unless audit log exists

### Fix

- If book is listed but rejected, UI should show **conflict state** clearly

---

## 6. `/admin/users` — Users

### Purpose

Manage buyers, artists, admins.

### What’s good now

- Role filters (artist/user), art style filter, verify toggle for artists
- Summary: total, artists, verified, premium

### What’s still wrong

- No **Admin** role filter in UI (backend supports it)
- No ban/suspend
- No user detail page
- Verify/unverify duplicates Verify Artists page
- Doesn’t show purchase count (buyer) or sales count (artist)
- No Stripe Connect status

### Add

- Role filter: Admin
- Row actions: view user, view sketchbooks, view purchases/sales, verify, suspend
- Columns: plan, verified, purchases, sales, balance, Stripe connected
- User detail drawer with activity summary

### Remove

- Duplicate verification UX (pick **one** home: Users or Verify Artists)

### Refine

- **Users** = account management
- **Verify Artists** = verification queue only

---

## 7. `/admin/verify-artists` — Verify Artists

### Purpose

Queue for **`is_verified`** badge approval.

### What’s good now

- Card layout with bio, art style, sketchbook count
- More info modal with social links
- Verify / unverify / delete

### What’s still wrong

- **Delete artist** is too destructive for v1 admin
- Overlaps with Users page verify actions
- Not tied to onboarding completion state
- No verification criteria checklist (portfolio, public books, etc.)

### Add

- Verification checklist UI (onboarding done, X public books, profile complete)
- Actions: verify, request more info, reject verification
- Link to artist public profile + studio

### Remove

- Hard delete (replace with deactivate/suspend)

### Refine

- Default tab: **Unverified queue**, not general artist browser

---

## 8. `/admin/payouts` — Payouts / Artist balances

### Purpose

Pay artists their **`balance`** earned from purchase `artist_share`.

### What’s good now

- Shows artists with balance > 0
- Paid-this-month now uses purchase artist_share
- Shows plan + Stripe connected status

### What’s still wrong

- Not in sidebar (hidden page)
- **Approve payout** action is meaningless today
- **Mark paid** only zeroes balance — no payout record/history
- No breakdown of which purchases contributed to balance
- Stripe Connect workflow not reflected (manual vs automated)

### Add

- Sidebar link under Marketplace group
- Payout history table (date, artist, amount, method, admin who marked paid)
- Row action: view earnings breakdown (from purchases)
- Status: pending / paid / on hold

### Remove

- “Approve” button until there’s a real approval workflow

### Fix

- Rename page to **“Artist balances”** or **“Payouts”** with clear subtitle: “Balances accumulate from purchase artist shares”

---

## 9. `/admin/ai-queue` — AI Processing Queue

### Purpose

Monitor/fix page AI processing (`Page.ai_status`).

### What’s good now

- Real feature aligned with platform
- Status filters, retry, cancel
- Summary counts

### What’s still wrong

- Not in sidebar
- **Cancel deletes page** — too destructive without confirm
- Retry sets pending but may not re-dispatch job
- No link to sketchbook detail
- No failure reason displayed

### Add

- Sidebar link with failed-count badge
- Confirm modal on cancel
- Retry should trigger actual reprocessing job
- Click row → sketchbook detail
- Filter by artist / sketchbook

### Remove

- Nothing major — keep this page

---

## 10. `/admin/comments` — Comment moderation

### Purpose

Remove bad comments and act on users.

### What’s good now

- Delete comment works
- Search + summary counts
- Shows sketchbook context

### What’s still wrong

- Not in sidebar
- **Warn / Ban are fake** (backend stub)
- No reported-comments system
- No link to sketchbook or disable-comments action

### Add

- Sidebar link
- View sketchbook / view thread
- Disable comments on sketchbook (uses existing `allow_comments` field)

### Remove

- Warn/Ban buttons until real moderation exists

### Fix

- If ban is added later, it should integrate with user suspend — not toast-only

---

## 11. `/admin/marketplace-fees` — Marketplace Fees

### Purpose

Show platform economics from purchases.

### What’s good now

- Purchase-based revenue charts
- Pro 15% / Free 20% tiers shown
- Fake “update commission” removed

### What’s still wrong

- Not in sidebar (only reachable from dashboard quick action)
- Read-only but Settings still partially duplicates commission UI
- No breakdown of revenue by artist plan tier
- No personal vs commercial license revenue split

### Add

- Sidebar link
- Charts: revenue by plan tier, by license type
- Note that fees are applied at fulfillment time per artist plan

### Remove

- Any remaining single-rate commission editing anywhere

---

## 12. `/admin/settings` — Settings

### Purpose

Real platform-wide admin configuration.

### What’s good now

- Commission card now references tiered fees (read-only)

### What’s still wrong

- Most settings are **local state only** — save toast without API
- Auto-review, maintenance mode, admin email not wired
- Commission modal still exists in code path for other settings confusion

### Add (only when backend exists)

- **Listing moderation mode** (require admin approval before sale goes live)
- **AI auto-review** toggle (auto-approve when all pages AI-complete)
- **Admin alert email**
- **Maintenance mode** (optional)

### Remove for now

- Fake save flows for unwired settings
- Commission editor (lives on Fees page, read-only)

### Fix

- Each setting must load/save from backend or be hidden

---

## 13. `/admin/profile` — Admin profile

### Purpose

Logged-in admin’s own account.

### What’s good now

- Edit profile + change password via existing artist settings endpoints
- Platform stats partially updated (purchases total)

### What’s still wrong

- Shows **platform-wide KPIs** on a personal profile page (wrong context)
- Logout buried here instead of global topbar

### Add

- Personal info only: name, email, role, last login

### Remove

- Platform revenue / purchases totals from profile (belong on Dashboard)

### Fix

- Move logout to AdminLayout topbar

---

## Cross-platform gaps (backend + product)

These affect multiple admin pages:

| Gap | Impact |
|-----|--------|
| **`review_status` not wired** | Admin moderation is cosmetic |
| **No admin middleware** | Any logged-in user could hit admin APIs |
| **No payout ledger** | Payouts page can’t be trustworthy |
| **Ban/suspend not implemented** | Comments/Users actions are fake |
| **No listing approval gate** | Artists can list without admin review |
| **Refund flow unclear** | Sales status filters may lie |
| **Download job status not in admin** | Sales page can’t show fulfillment pipeline |
| **Legacy `Transaction` table** | May still exist in DB/seeds — admin should ignore it entirely |

---

## Recommended build order

1. **AdminLayout + sidebar + auth guard + admin API middleware**
2. **Wire `review_status` to platform rules** (decide + implement)
3. **Rename `/admin/reports` → `/admin/sales`**
4. **Add row actions + filters on Listings and Sales**
5. **Payout history + remove fake approve**
6. **AI Queue polish + sidebar badges**
7. **Settings: only real persisted config**
8. **Responsive/mobile pass**

---

## Top 5 priorities

1. Shared **AdminLayout** + full sidebar (stop hiding 6 pages)
2. **`is_admin` guard** on all admin pages + APIs
3. **Define and wire `review_status`** to listing/checkout
4. **Sales page**: filters + purchase detail + refresh download
5. **Remove all fake actions** (ban, warn, approve payout, fake settings save)

---

## Admin page inventory

| Route | Page | In sidebar? |
|-------|------|-------------|
| `/admin` | Dashboard | Yes |
| `/admin/marketplace` | Listings | Yes (as Marketplace) |
| `/admin/users` | Users | Yes |
| `/admin/sketchbooks` | Sketchbooks | Yes |
| `/admin/reports` | Sales | Yes (as Sales) |
| `/admin/settings` | Settings | Yes |
| `/admin/payouts` | Payouts | No |
| `/admin/ai-queue` | AI Queue | No |
| `/admin/verify-artists` | Verify Artists | No |
| `/admin/comments` | Comments | No |
| `/admin/marketplace-fees` | Marketplace Fees | No |
| `/admin/profile` | Admin Profile | No |

---

*Document generated for Sketchify admin dashboard refinement. Update as implementation progresses.*
