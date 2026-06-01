# MPD — Sketchify

Modèle Physique de Données — **types MySQL**, index, contraintes `ON DELETE`, implémentation Laravel.

> **Niveau physique MERISE** — distinct du [MCD](./MCD.md) (conceptuel) et du [MLD](./MLD.md) (logique).  
> **Source :** `backend/database/migrations/` (45 migrations) · **ORM :** Eloquent · **22 modèles métier**  
> **Figures rapport (Fig. 26) :** `Sketchify_MPD_01..04_*.png` + global [`Sketchify_MPD.png`](./Sketchify_MPD.png)

---

## 1. Environnement physique

| Paramètre | Développement | Production |
|-----------|---------------|------------|
| SGBD | SQLite 3 (`database/database.sqlite`) | MySQL 8 / MariaDB |
| Jeu de caractères | UTF-8 | `utf8mb4` / `utf8mb4_unicode_ci` |
| Moteur (MySQL) | — | InnoDB |
| Clés primaires | `BIGINT` auto-incrément (`id()`) | idem |
| Horodatage | `created_at`, `updated_at` (TIMESTAMP) | idem |
| JSON | Colonnes natives SQLite / MySQL | `technique_tags`, `social_links`, `data` (notifications) |

### Persistance hors base

Les binaires (images de pages, pièces jointes chat, PDF générés) sont stockés sur le **système de fichiers** (`storage/app/public/`), référencés par des chemins `VARCHAR(255)` en base — pas de BLOB métier.

| Ressource | Colonne(s) | Emplacement disque |
|-----------|------------|-------------------|
| Page carnet | `pages.image_url_*` | `storage/app/public/sketchbooks/` |
| Avatar | `users.avatar_url` | `storage/app/public/avatars/` |
| Message image/audio | `messages.image_path`, `audio_path` | `storage/app/public/messages/` |
| PDF achat | généré à la volée | `storage/app/purchases/` (token 72 h) |

---

## 2. Correspondance MLD → types physiques

| Type logique MLD | SQLite (dev) | MySQL (prod) |
|------------------|--------------|--------------|
| BIGINT PK | INTEGER PRIMARY KEY AUTOINCREMENT | BIGINT UNSIGNED AUTO_INCREMENT |
| VARCHAR(n) | TEXT / VARCHAR | VARCHAR(n) |
| TEXT | TEXT | TEXT |
| DECIMAL(p,s) | NUMERIC | DECIMAL(p,s) |
| BOOLEAN | TINYINT(1) | TINYINT(1) |
| ENUM(…) | TEXT + CHECK ou VARCHAR | ENUM(…) |
| JSON | TEXT (JSON) | JSON |
| TIMESTAMP | DATETIME | TIMESTAMP NULL |

---

## 3. Tables métier — contraintes d'intégrité

### Clés étrangères avec action `ON DELETE`

| Table enfant | Colonne FK | Table parent | ON DELETE |
|--------------|------------|--------------|-----------|
| `sketchbooks` | `user_id` | `users` | **CASCADE** |
| `pages` | `sketchbook_id` | `sketchbooks` | **CASCADE** |
| `purchases` | `buyer_id`, `artist_id` | `users` | **CASCADE** |
| `purchases` | `sketchbook_id` | `sketchbooks` | **CASCADE** |
| `payouts` | `artist_id` | `users` | **CASCADE** |
| `payouts` | `admin_id` | `users` | **SET NULL** |
| `comment_reports` | `comment_id` | `comments` | **CASCADE** |
| `comment_reports` | `reporter_id` | `users` | **CASCADE** |
| `comment_reports` | `reviewed_by` | `users` | **SET NULL** |
| `messages` | `reply_to_id` | `messages` | **SET NULL** |
| `sketchbook_views` | `last_page_id` | `pages` | **SET NULL** |

> Les autres FK (`follows`, `likes`, `comments`, `conversations`, etc.) utilisent `constrained()` Laravel (CASCADE par défaut sur la plupart des créations).

### Unicité physique (UK)

| Table | Contrainte |
|-------|------------|
| `users` | `username` UK, `email` UK |
| `settings` | `key` UK |
| `purchases` | `download_token` UK |
| `purchases` | **UK composite** `(buyer_id, sketchbook_id, license_type)` |
| `comment_reports` | **UK composite** `(comment_id, reporter_id)` |
| `follows` | paire `(follower_id, followed_id)` |
| `likes` | paire `(user_id, sketchbook_id)` |
| `message_reactions` | paire `(message_id, user_id, reaction)` |

### Énumérations physiques

| Table | Colonne | Valeurs |
|-------|---------|---------|
| `users` | `account_plan` | `free`, `premium` |
| `sketchbooks` | `visibility` | `public`, `private`, `unlisted` |
| `sketchbooks` | `review_status` | `pending`, `approved`, `rejected` |
| `sketchbooks` | `category` | `personal`, `professional`, `completed` |
| `purchases` | `license_type` | `personal`, `commercial` |
| `purchases` | `status` | `pending`, `completed`, `refunded` |
| `live_sessions` | `status` | `scheduled`, `live`, `ended` |

---

## 4. Index physiques (performance)

Migration `2026_05_24_161910_add_indexes_for_performance.php` :

| Table | Index | Colonnes |
|-------|-------|----------|
| `sketchbooks` | simple | `review_status`, `visibility`, `is_for_sale`, `created_at` |
| `sketchbooks` | `sketchbooks_status_created_idx` | `(review_status, created_at)` |
| `sketchbooks` | `sketchbooks_vis_updated_idx` | `(visibility, updated_at)` |
| `purchases` | simple | `status`, `created_at` |
| `purchases` | `purchases_status_created_idx` | `(status, created_at)` |
| `purchases` | simple | `stripe_session_id` |
| `pages` | simple | `ai_status` |
| `pages` | `pages_sketchbook_ai_idx` | `(sketchbook_id, ai_status)` |
| `users` | `users_artist_verified_idx` | `(is_artist, is_verified)` |
| `users` | `users_artist_balance_idx` | `(is_artist, balance)` |
| `payouts` | composite | `(artist_id, status)`, `status` |
| `comment_reports` | simple | `status` |

---

## 5. Inventaire des tables (MPD complet)

### 5.1 Noyau & studio

| Table | PK | Colonnes clés | Taille indicative |
|-------|----|--------------|-------------------|
| `users` | `id` | username(50), email(100), password(255), rôles, plan, balance | ~25 colonnes |
| `sketchbooks` | `id` | user_id FK, title(100), visibility, review_status, prix USD | ~22 colonnes |
| `pages` | `id` | sketchbook_id FK, order_index, urls, ai_status | ~12 colonnes |
| `verification_tokens` | `id` | user_id FK, code(6), expires_at | 4 colonnes |
| `settings` | `id` | key UK, value TEXT | 3 colonnes |
| `sketchbook_views` | `id` | user_id, sketchbook_id, last_page_id, progress_pct | 6 colonnes |

![MPD Module 1 — Noyau](./Sketchify_MPD_01_Noyau.png)

### 5.2 Marketplace

| Table | PK | Colonnes clés |
|-------|----|--------------|
| `purchases` | `id` | buyer_id, artist_id, sketchbook_id, license_type, stripe_*, download_token(64) |
| `payouts` | `id` | artist_id, amount DECIMAL(12,2), status, admin_id |
| `transactions` | `id` | journal comptable interne |
| `reviews` | `id` | user_id, sketchbook_id, rating, comment |

![MPD Module 2 — Marketplace](./Sketchify_MPD_02_Marketplace.png)

### 5.3 Social

| Table | PK | Colonnes clés |
|-------|----|--------------|
| `follows` | `id` | follower_id, followed_id |
| `likes` | `id` | user_id, sketchbook_id |
| `comments` | `id` | user_id, sketchbook_id, body TEXT, likes |
| `comment_reports` | `id` | comment_id, reporter_id, status |
| `notifications` | `id` | user_id, type(100), data JSON, read_at |
| `library_lists` | `id` | user_id, name(255), is_private |
| `library_list_items` | `id` | library_list_id, sketchbook_id |
| `blocked_users` | `id` | user_id, blocked_id |

![MPD Module 3 — Social](./Sketchify_MPD_03_Social.png)

### 5.4 Communication & live

| Table | PK | Colonnes clés |
|-------|----|--------------|
| `conversations` | `id` | user_one_id, user_two_id, hidden_for_ids JSON |
| `messages` | `id` | conversation_id, sender_id, reply_to_id, content, image_path, audio_path |
| `message_reactions` | `id` | message_id, user_id, reaction(50) |
| `live_sessions` | `id` | user_id, title, status ENUM, stream_url |
| `live_session_reminders` | `id` | rappels sessions planifiées |

![MPD Module 4 — Communication](./Sketchify_MPD_04_Communication.png)

### 5.5 Infrastructure Laravel (hors modèle métier)

| Table | Rôle |
|-------|------|
| `sessions` | Sessions web (`user_id` index) |
| `password_reset_tokens` | Réinitialisation mot de passe |
| `personal_access_tokens` | API Sanctum |
| `jobs`, `job_batches`, `failed_jobs` | Queue asynchrone (IA, PDF) |
| `cache`, `cache_locks` | Cache applicatif |

---

## 6. Schéma physique global

> **Niveau physique** — types MySQL, `NOT NULL`, `ON DELETE CASCADE/SET NULL`, contraintes UK.  
> Distinct du [MLD](./MLD.md) qui ne modélise que les tables et clés logiques.

Source : [`sources/mpd/Sketchify_MPD.mmd`](./sources/mpd/Sketchify_MPD.mmd) · PNG : [`Sketchify_MPD.png`](./Sketchify_MPD.png)

```mermaid
erDiagram
    users {
        BIGINT id PK "AUTO_INCREMENT"
        VARCHAR username UK "NOT NULL"
        VARCHAR email UK "NOT NULL"
        TINYINT is_artist "DEFAULT 0"
        ENUM account_plan "free|premium"
        DECIMAL balance "DEFAULT 0"
    }

    sketchbooks {
        BIGINT id PK
        BIGINT user_id FK "NOT NULL"
        VARCHAR title "NOT NULL"
        ENUM visibility
        ENUM review_status
        DECIMAL price_personal
    }

    pages {
        BIGINT id PK
        BIGINT sketchbook_id FK "NOT NULL"
        INT order_index "NOT NULL"
        ENUM ai_status
    }

    purchases {
        BIGINT id PK
        BIGINT buyer_id FK
        BIGINT sketchbook_id FK
        ENUM license_type
        VARCHAR download_token UK
    }

    users ||--o{ sketchbooks : "FK user_id ON DELETE CASCADE"
    sketchbooks ||--o{ pages : "FK sketchbook_id ON DELETE CASCADE"
    users ||--o{ purchases : "FK buyer_id ON DELETE CASCADE"
    sketchbooks ||--o{ purchases : "FK sketchbook_id ON DELETE CASCADE"
```

---

## 7. Correspondance MERISE

| Niveau | Fichier | Rôle |
|--------|---------|------|
| MCD | [MCD.md](./MCD.md) | Entités & associations métier |
| MLD | [MLD.md](./MLD.md) | Tables relationnelles normalisées |
| **MPD** | **MPD.md** (ce fichier) | Types, index, FK, SGBD, stockage |
| Classes | [CLASSES.md](./CLASSES.md) | Mapping objet (Eloquent) |

---

## 8. Déploiement & migration

```bash
cd backend
php artisan migrate          # applique les 45 migrations
php artisan db:show          # inspecte le schéma SQLite/MySQL
```

Fichier de configuration : `backend/config/database.php` · connexion par défaut via `.env` (`DB_CONNECTION`).

---

## Figure export (PNG)

> Aperçu GitHub / insertion rapport Word

![MPD global Sketchify](./Sketchify_MPD.png)
