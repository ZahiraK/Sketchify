<p align="center">
  <img src="docs/assets/sketchify_logo.png" alt="Sketchify logo" width="200">
</p>

# Sketchify — Digital sketchbooks & artist marketplace

![Sketchify marketplace](docs/assets/marketplace.png)
![Sketchify flipbook reader](docs/assets/reader.png)

**Version:** 1.0 (MVP)
**Stack:** React 19 · Vite · Laravel 12 · FastAPI · Gemini Vision · Stripe

Sketchify is a full-stack platform where artists digitize physical sketchbooks, organize them in a virtual studio, and sell work on a social marketplace. Collectors can follow artists, save sketchbooks to their library, and purchase digital editions with license certificates.

## Key features

| Area | What it does |
|------|--------------|
| Artist Studio | Create sketchbooks (4-step wizard), upload pages, reorder, set cover, archive |
| AI pipeline | Gemini validates uploads as artwork; auto-generates technique tags |
| Marketplace | List sketchbooks (USD), Stripe checkout, PDF + license delivery |
| Plans | Free (500 MB, 2 listings, 20% fee) · Pro (10 GB, unlimited listings, 15% fee) |
| Social | Follows, likes, comments, private messaging, notifications |
| Reader | Flipbook viewer with page progress and screenshot-deterrent watermark |
| Admin | Dashboard for users, sketchbooks, marketplace, reports |
| i18n | English, French, German, Spanish, Arabic (app + admin) |

## Project structure

Monorepo layout:

```
Sketchify/
├── frontend/      React 19 + Vite 7 + Tailwind CSS 4
├── backend/       Laravel 12 REST API (Sanctum auth)
├── ai_service/    FastAPI microservice (Gemini Vision)
├── docs/          Diagrams (use cases, MCD/MLD/MPD, sequences, planning)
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

### Local URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000/api |
| AI service | http://localhost:8001 |

The Vite dev server proxies `/api` and `/storage` to Laravel — no frontend `.env` is required for local dev.

## Prerequisites

- Node.js 18+ and npm
- PHP 8.2+ and [Composer](https://getcomposer.org/)
- Python 3.10+ and pip
- Google Gemini API key (for the AI service)
- Stripe test keys (optional — mock checkout available in local dev)

Default database is SQLite (`backend/database/database.sqlite`). MySQL can be configured in `backend/.env` instead.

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

In local / testing, page AI processing runs synchronously — no queue worker needed for sketchbook uploads.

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
cp .env.example .env          # Windows: copy .env.example .env
```

Then put your own key in `ai_service/.env`:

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

> **Never commit `.env` files or API keys.** They are listed in `.gitignore`.

## Quick start (Windows)

From the repo root:

```bash
start_project.bat
```

This opens three terminals — backend (`:8000`), frontend (`:5173`), and AI service (`:8001`).

## Demo seed data (optional)

For a full demo (artists, profile photos, sketchbook pages, marketplace listings, live sessions, chat):

```bash
cd backend
php artisan storage:link
php artisan migrate:fresh --seed
# or without wiping:
php artisan db:seed --class=SoutenanceSeeder
```

The seeders create demo accounts (admin, collector, and several artists). Their credentials are defined in the seeder files under `backend/database/seeders/`.

> **Development only.** Never run the seeders in production, and change all seeded passwords before any deployment.

Images are downloaded once into `storage/app/public/demo/` (Unsplash). Re-running is safe — existing files are reused.

Additional seeders (run manually if needed):

```bash
php artisan db:seed --class=AdminDashboardSeeder
php artisan db:seed --class=UserLandingSeeder
```

## Plans & pricing

Single source of truth: `backend/config/sketchify.php`, exposed to the frontend via `GET /api/plans`.

The React app fetches live prices through `frontend/src/api/plans.js` and `usePlans()` — no duplicated hardcoded prices in the UI.

| Plan | Price | Storage | Marketplace listings | Platform fee |
|------|-------|---------|----------------------|--------------|
| Studio Basic (free) | $0 | 500 MB | 2 | 20% |
| Sketchify Pro | $9.99/mo · $99/yr | 10 GB | Unlimited | 15% |

Public plans page: `/plans` (opens standalone, no site header/footer).

## Architecture notes

- **Auth:** Laravel Sanctum bearer tokens; Google OAuth on the frontend
- **Storage:** Local public disk by default (`storage/app/public`); S3/R2 can be swapped in controllers
- **Marketplace:** `FulfillPurchase` service handles idempotent purchases, fee calculation, balance updates, and PDF generation jobs
- **AI:** Laravel calls `ArtAiValidator` → `ai_service /analyze` on upload; tags via `ProcessSketchbookPageJob` → `/tags`
- **Real-time chat:** Backend supports Laravel Reverb broadcasting; frontend currently polls for messages

## Documentation

Diagrams (use cases, MCD/MLD/MPD, sequences, planning) are in [`docs/diagrams`](docs/diagrams).

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) first, then look for issues labeled `good first issue` or `help wanted`.

Ideas where help is especially welcome:

- Real-time chat with Laravel Reverb (replace polling)
- S3 / Cloudflare R2 storage support
- macOS / Linux start script (`start_project.sh`)
- Tests for the marketplace purchase flow
- More languages and RTL/accessibility improvements

## Authors

- **Zahira KTAIB** — Lead Developer
- **Aya El Assri** — Lead Developer

Project developed as part of the Full Stack Web Development program at Cité des Métiers et des Compétences (2025–2026).

## License

MIT. See [LICENSE](LICENSE).