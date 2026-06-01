# Sketchify — Digital sketchbooks & artist marketplace

> **Version:** 1.0 (MVP)  
> **Stack:** React 19 · Vite · Laravel 12 · FastAPI · Gemini Vision · Stripe

Sketchify is a full-stack platform where artists **digitize** physical sketchbooks, **organize** them in a virtual studio, and **sell** work on a social marketplace. Collectors can follow artists, save sketchbooks to their library, and purchase digital editions with license certificates.

---

## Key features

| Area | What it does |
|------|----------------|
| **Artist Studio** | Create sketchbooks (4-step wizard), upload pages, reorder, set cover, archive |
| **AI pipeline** | Gemini validates uploads as artwork; auto-generates technique tags |
| **Marketplace** | List sketchbooks (USD), Stripe checkout, PDF + license delivery |
| **Plans** | Free (500 MB, 2 listings, 20% fee) · Pro (10 GB, unlimited listings, 15% fee) |
| **Social** | Follows, likes, comments, private messaging, notifications |
| **Reader** | Flipbook viewer with page progress and screenshot-deterrent watermark |
| **Admin** | Dashboard for users, sketchbooks, marketplace, reports |
| **i18n** | English, French, German, Spanish, Arabic (app + admin) |

---

## Project structure

Monorepo layout:

```
Sketchify/
├── frontend/      React 19 + Vite 7 + Tailwind CSS 4
├── backend/       Laravel 12 REST API (Sanctum auth)
├── ai_service/    FastAPI microservice (Gemini Vision)
└── start_project.bat   Windows launcher (all three services)
```

| Folder | Role |
|--------|------|
| `frontend/src/pages/` | Routes by domain — `ArtistStudio/`, `Marketplace/`, `UserLanding/`, `admin/`, `Viewer/` |
| `backend/app/Http/Controllers/Api/` | REST controllers |
| `backend/app/Services/Marketplace/` | Purchase fulfillment, PDF & license generation |
| `backend/app/Support/` | `PlanConfig`, `StorageUsage`, `ArtAiValidator` |
| `backend/config/sketchify.php` | Canonical plan limits & pricing (USD) |
| `ai_service/main.py` | `POST /analyze` (art check) · `POST /tags` (technique tags) |

**Local URLs**

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api |
| AI service | http://localhost:8001 |

The Vite dev server proxies `/api` and `/storage` to Laravel — no frontend `.env` is required for local dev.

---

## Prerequisites

- **Node.js** 18+ and npm
- **PHP** 8.2+ and [Composer](https://getcomposer.org/)
- **Python** 3.10+ and pip
- **Google Gemini API key** (for the AI service)
- **Stripe** test keys (optional — mock checkout available in local dev)

Default database is **SQLite** (`backend/database/database.sqlite`). MySQL can be configured in `backend/.env` instead.

---

## Installation

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env          # Windows: copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan storage:link
```

Edit `backend/.env`:

```env
APP_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
SKETCHIFY_AI_URL=http://localhost:8001

# Optional — Stripe (marketplace + Pro subscription)
STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...
```

Start the API:

```bash
php artisan serve
```

For background jobs in non-local environments:

```bash
php artisan queue:work
```

> In `local` / `testing`, page AI processing runs synchronously — no queue worker needed for sketchbook uploads.

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Optional — only if the Vite proxy is not used:

```env
# frontend/.env
VITE_API_URL=http://127.0.0.1:8000/api
```

### 3. AI service (FastAPI + Gemini)

```bash
cd ai_service
pip install -r requirements.txt
```

Create `ai_service/.env`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Start the service:

```bash
python main.py
# or on Windows:
start.bat
```

Health check: `GET http://localhost:8001/health`

---

## Quick start (Windows)

From the repo root:

```bat
start_project.bat
```

This opens three terminals — backend (:8000), frontend (:5173), and AI service (:8001).

---

## Dev seed data (optional)

For a **full demo** before your soutenance (artists, profile photos, sketchbook pages, marketplace listings, live sessions, chat):

```bash
cd backend
php artisan storage:link
php artisan migrate:fresh --seed
# or without wiping:
php artisan db:seed --class=SoutenanceSeeder
```

**Demo logins** (password: `password` unless noted):

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sketchify.com | admin123 |
| Presenter | zahira@sketchify.demo | password |
| Collector | collector@sketchify.demo | password |
| Demo artists | yasmine@sketchify.demo, karim@sketchify.demo, … | password |

Images are downloaded once into `storage/app/public/demo/` (Unsplash). Re-run is safe — existing files are reused.

Additional seeders (run manually if needed):

```bash
php artisan db:seed --class=AdminDashboardSeeder
php artisan db:seed --class=UserLandingSeeder
```

---

## Plans & pricing

**Single source of truth:** `backend/config/sketchify.php`, exposed to the frontend via `GET /api/plans`.

The React app fetches live prices through `frontend/src/api/plans.js` and `usePlans()` — no duplicated hardcoded prices in the UI.

| Plan | Price | Storage | Marketplace listings | Platform fee |
|------|-------|---------|----------------------|--------------|
| **Studio Basic** (free) | $0 | 500 MB | 2 | 20% |
| **Sketchify Pro** | $9.99/mo · $99/yr | 10 GB | Unlimited | 15% |

Public plans page: `/plans` (opens standalone, no site header/footer).

---

## Architecture notes

- **Auth:** Laravel Sanctum bearer tokens; Google OAuth on the frontend
- **Storage:** Local `public` disk by default (`storage/app/public`); S3/R2 can be swapped in controllers
- **Marketplace:** `FulfillPurchase` service handles idempotent purchases, fee calculation, balance updates, and PDF generation jobs
- **AI:** Laravel calls `ArtAiValidator` → `ai_service` `/analyze` on upload; tags via `ProcessSketchbookPageJob` → `/tags`
- **Real-time chat:** Backend supports Laravel Reverb broadcasting; frontend currently polls for messages

---

## Authors

**Zahira KTAIB** — Lead Developer  
**Aya El Assri** — Lead Developer

Project developed as part of the Full Stack Web Development program at Cité des Métiers et des Compétences (2025–2026).
