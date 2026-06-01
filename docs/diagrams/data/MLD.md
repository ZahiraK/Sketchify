# MLD MERISE — Sketchify

Modèle Logique de Données — **tables SQL**, clés primaires (PK), étrangères (FK) et unicité (UK).

> **Niveau logique MERISE** — distinct du [MCD](./MCD.md) (entités FR sans SQL) et du [MPD](./MPD.md) (types MySQL + `ON DELETE`).  
> Implémentation : `backend/database/migrations/` · **24 tables métier** (+ framework Laravel)  
> SGBD : SQLite (dev) / MySQL (prod) · **Devise : USD**

Le MLD est découpé en **4 vues modulaires** alignées sur le MCD.

> **Figures rapport (Fig. 25) :**  
> `Sketchify_MLD_01_Noyau.png` · `02_Marketplace` · `03_Social` · `04_Communication` · global [`Sketchify_MLD.png`](./Sketchify_MLD.png)

---

## 1. Noyau — Utilisateur · Carnet · Page

### Table `users`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK**, auto_increment |
| username | VARCHAR(50) | **UK**, NOT NULL |
| email | VARCHAR(100) | **UK**, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| display_name | VARCHAR(255) | NULL |
| location | VARCHAR(255) | NULL |
| is_artist | BOOLEAN | DEFAULT false |
| is_admin | BOOLEAN | DEFAULT false |
| is_banned | BOOLEAN | DEFAULT false |
| is_verified | BOOLEAN | DEFAULT false |
| bio | TEXT | NULL |
| avatar_url | VARCHAR(255) | NULL |
| social_links | JSON | NULL |
| art_style | VARCHAR(100) | NULL |
| mediums | JSON | NULL |
| studio_name | VARCHAR(255) | NULL |
| brand_color | VARCHAR(7) | DEFAULT #6366F1 |
| stripe_account_id | VARCHAR(255) | NULL |
| balance | DECIMAL(10,2) | DEFAULT 0 |
| stripe_customer_id | VARCHAR(255) | NULL |
| default_payment_method_id | VARCHAR(255) | NULL |
| account_plan | ENUM(free, premium) | DEFAULT free |
| storage_limit_mb | INT | DEFAULT 500 |
| storage_used_mb | INT | DEFAULT 0 |
| stripe_subscription_id | VARCHAR(255) | NULL |
| payout_email | VARCHAR(255) | NULL |
| marketplace_listings_count | SMALLINT UNSIGNED | DEFAULT 0 |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Table `sketchbooks`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, ON DELETE CASCADE |
| title | VARCHAR(100) | NOT NULL |
| description | TEXT | NULL |
| cover_image_url | VARCHAR(255) | NULL |
| cover_color | VARCHAR(7) | DEFAULT #3B82F6 |
| paper_brand | VARCHAR(50) | NULL |
| paper_format | VARCHAR(20) | NULL |
| paper_type | VARCHAR(50) | NULL |
| technique_tags | JSON | NULL |
| category | ENUM(personal, professional, completed) | NULL |
| is_archived | BOOLEAN | DEFAULT false |
| last_opened_at | TIMESTAMP | NULL |
| is_for_sale | BOOLEAN | DEFAULT false |
| marketplace_pending | BOOLEAN | DEFAULT false |
| price | DECIMAL(10,2) | NULL *(legacy)* |
| license_type | ENUM(personal, commercial) | DEFAULT personal *(legacy)* |
| price_personal | DECIMAL(8,2) | NULL |
| price_commercial | DECIMAL(8,2) | NULL |
| marketplace_description | TEXT | NULL |
| total_sales | INT UNSIGNED | DEFAULT 0 |
| is_marketplace_boosted | BOOLEAN | DEFAULT false |
| visibility | ENUM(public, private, unlisted) | DEFAULT private |
| review_status | ENUM(pending, approved, rejected) | DEFAULT approved |
| admin_hidden_reason | TEXT | NULL |
| admin_hidden_at | TIMESTAMP | NULL |
| allow_comments | BOOLEAN | DEFAULT true |
| views_count | BIGINT UNSIGNED | DEFAULT 0 |
| likes_count | BIGINT UNSIGNED | DEFAULT 0 |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Table `pages`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| order_index | INT UNSIGNED | NOT NULL |
| is_starred | BOOLEAN | DEFAULT false |
| image_url_original | VARCHAR(255) | NOT NULL |
| image_url_processed | VARCHAR(255) | NULL |
| image_url_thumbnail | VARCHAR(255) | NULL |
| ai_status | ENUM(pending, processing, completed, failed) | DEFAULT pending |
| ai_failure_reason | VARCHAR(500) | NULL |
| is_preview_ready | BOOLEAN | DEFAULT false |
| is_visible | BOOLEAN | DEFAULT true |
| created_at | TIMESTAMP | |

### Table `verification_tokens`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| email | VARCHAR(255) | NOT NULL |
| code | VARCHAR(255) | NOT NULL |
| expires_at | TIMESTAMP | NOT NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Table `settings`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| key | VARCHAR(255) | **UK** |
| value | TEXT | NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Diagramme MLD — Noyau

> **Niveau logique** — noms de tables SQL, colonnes PK/FK. Pas de types physiques ni `ON DELETE`.

```mermaid
erDiagram
    users ||--o{ sketchbooks : "user_id"
    sketchbooks ||--o{ pages : "sketchbook_id"
    users {
        bigint id PK
        varchar username UK
        varchar email UK
        boolean is_artist
        enum account_plan
        decimal balance
    }
    sketchbooks {
        bigint id PK
        bigint user_id FK
        varchar title
        enum visibility
        enum review_status
        boolean is_for_sale
    }
    pages {
        bigint id PK
        bigint sketchbook_id FK
        int order_index
        enum ai_status
    }
    verification_tokens {
        bigint id PK
        varchar email
        varchar code
        datetime expires_at
    }
    settings {
        bigint id PK
        varchar key UK
        text value
    }
```

![MLD Module 1 — Noyau](./Sketchify_MLD_01_Noyau.png)

---

## 2. Marketplace — Achat · Retrait · Transaction · Avis

### Table `purchases`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| buyer_id | BIGINT | **FK → users.id**, CASCADE |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| artist_id | BIGINT | **FK → users.id**, CASCADE |
| license_type | ENUM(personal, commercial) | NOT NULL |
| amount_paid | DECIMAL(8,2) | NOT NULL |
| currency | CHAR(3) | DEFAULT usd |
| platform_fee_pct | SMALLINT UNSIGNED | NOT NULL |
| artist_share | DECIMAL(8,2) | NOT NULL |
| stripe_payment_id | VARCHAR(255) | NULL |
| stripe_session_id | VARCHAR(255) | NULL, INDEX |
| download_token | VARCHAR(64) | **UK**, NULL |
| token_expires_at | TIMESTAMP | NULL |
| downloaded_at | TIMESTAMP | NULL |
| status | ENUM(pending, completed, refunded) | DEFAULT pending |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(buyer_id, sketchbook_id, license_type)`

### Table `payouts`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| artist_id | BIGINT | **FK → users.id**, CASCADE |
| amount | DECIMAL(12,2) | NOT NULL |
| status | VARCHAR(20) | DEFAULT requested |
| payout_email | VARCHAR(255) | NULL |
| method | VARCHAR(50) | NULL |
| admin_id | BIGINT | **FK → users.id**, SET NULL |
| notes | VARCHAR(500) | NULL |
| paid_at | TIMESTAMP | NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**Index :** `(artist_id, status)`, `status`

### Table `transactions`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| buyer_id | BIGINT | **FK → users.id** |
| seller_id | BIGINT | **FK → users.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| stripe_payment_id | VARCHAR(255) | NOT NULL |
| amount_total | DECIMAL(10,2) | NOT NULL |
| amount_artist | DECIMAL(10,2) | NOT NULL |
| amount_platform | DECIMAL(10,2) | NOT NULL |
| status | ENUM(pending, completed, refunded, failed) | DEFAULT pending |
| created_at | TIMESTAMP | |

> Journal comptable interne (Stripe). Distinct de `purchases` qui gère la licence et le téléchargement.

### Table `reviews`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| transaction_id | BIGINT | **FK → transactions.id**, CASCADE |
| rating | TINYINT UNSIGNED | NOT NULL (1–5) |
| comment | TEXT | NULL |
| created_at | TIMESTAMP | |

### Diagramme MLD — Marketplace

```mermaid
erDiagram
    users ||--o{ purchases : "buyer_id"
    users ||--o{ purchases : "artist_id"
    sketchbooks ||--o{ purchases : "sketchbook_id"
    users ||--o{ payouts : "artist_id"
    users ||--o{ payouts : "admin_id"
    users ||--o{ transactions : "buyer_id"
    users ||--o{ transactions : "seller_id"
    sketchbooks ||--o{ transactions : "sketchbook_id"
    users ||--o{ reviews : "user_id"
    sketchbooks ||--o{ reviews : "sketchbook_id"
    transactions ||--o{ reviews : "transaction_id"
    purchases {
        bigint id PK
        bigint buyer_id FK
        bigint artist_id FK
        bigint sketchbook_id FK
        enum license_type
        varchar download_token UK
    }
    payouts {
        bigint id PK
        bigint artist_id FK
        decimal amount
        varchar status
    }
    transactions {
        bigint id PK
        bigint buyer_id FK
        bigint seller_id FK
        decimal amount_total
        enum status
    }
    reviews {
        bigint id PK
        bigint user_id FK
        bigint transaction_id FK
        tinyint rating
    }
```

![MLD Module 2 — Marketplace](./Sketchify_MLD_02_Marketplace.png)

---

## 3. Social — Suivi · Like · Commentaire · Notification

### Table `follows`

| Colonne | Type | Contrainte |
|---------|------|------------|
| follower_id | BIGINT | **PK**, **FK → users.id**, CASCADE |
| followed_id | BIGINT | **PK**, **FK → users.id**, CASCADE |
| created_at | TIMESTAMP | |

> Pas de colonne `id` : clé primaire composite `(follower_id, followed_id)`.

### Table `likes`

| Colonne | Type | Contrainte |
|---------|------|------------|
| user_id | BIGINT | **PK**, **FK → users.id**, CASCADE |
| sketchbook_id | BIGINT | **PK**, **FK → sketchbooks.id**, CASCADE |
| created_at | TIMESTAMP | |

> Clé primaire composite `(user_id, sketchbook_id)`.

### Table `comments`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| body | TEXT | NOT NULL |
| likes | INT UNSIGNED | DEFAULT 0 |
| created_at | TIMESTAMP | |

### Table `comment_likes`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| comment_id | BIGINT | **FK → comments.id**, CASCADE |
| created_at | TIMESTAMP | |

**UK composite :** `(user_id, comment_id)`

### Table `comment_reports`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| comment_id | BIGINT | **FK → comments.id**, CASCADE |
| reporter_id | BIGINT | **FK → users.id**, CASCADE |
| reason | VARCHAR(500) | NULL |
| status | VARCHAR(20) | DEFAULT pending |
| reviewed_by | BIGINT | **FK → users.id**, SET NULL |
| reviewed_at | TIMESTAMP | NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(comment_id, reporter_id)`

### Table `notifications`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| type | ENUM | NOT NULL |
| data | JSON | NOT NULL |
| read_at | TIMESTAMP | NULL |
| created_at | TIMESTAMP | |

**Valeurs `type` :** `new_follower`, `new_message`, `sketchbook_like`, `live_start`, `sale_success`, `system_alert`, `pending_review`, `new_user`, `new_sale`

### Table `sketchbook_views`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| last_page_id | BIGINT | **FK → pages.id**, SET NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(user_id, sketchbook_id)`

### Diagramme MLD — Social

```mermaid
erDiagram
    users ||--o{ follows : "follower_id"
    users ||--o{ follows : "followed_id"
    users ||--o{ likes : "user_id"
    sketchbooks ||--o{ likes : "sketchbook_id"
    users ||--o{ comments : "user_id"
    sketchbooks ||--o{ comments : "sketchbook_id"
    comments ||--o{ comment_likes : "comment_id"
    users ||--o{ comment_likes : "user_id"
    comments ||--o{ comment_reports : "comment_id"
    users ||--o{ comment_reports : "reporter_id"
    users ||--o{ notifications : "user_id"
    users ||--o{ sketchbook_views : "user_id"
    sketchbooks ||--o{ sketchbook_views : "sketchbook_id"
    pages ||--o{ sketchbook_views : "last_page_id"
    follows {
        bigint follower_id PK_FK
        bigint followed_id PK_FK
    }
    likes {
        bigint user_id PK_FK
        bigint sketchbook_id PK_FK
    }
    comments {
        bigint id PK
        bigint user_id FK
        bigint sketchbook_id FK
        text body
    }
    comment_reports {
        bigint id PK
        bigint comment_id FK
        varchar status
    }
    notifications {
        bigint id PK
        bigint user_id FK
        enum type
        json data
    }
    sketchbook_views {
        bigint id PK
        bigint user_id FK
        bigint sketchbook_id FK
        bigint last_page_id FK
    }
```

![MLD Module 3 — Social](./Sketchify_MLD_03_Social.png)

---

## 4. Communication — Chat · Live · Bibliothèque · Blocage

### Table `conversations`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_one_id | BIGINT | **FK → users.id**, CASCADE |
| user_two_id | BIGINT | **FK → users.id**, CASCADE |
| hidden_for_ids | JSON | NULL |
| updated_at | TIMESTAMP | |

**UK composite :** `(user_one_id, user_two_id)`

### Table `messages`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| conversation_id | BIGINT | **FK → conversations.id**, CASCADE |
| sender_id | BIGINT | **FK → users.id**, CASCADE |
| reply_to_id | BIGINT | **FK → messages.id**, SET NULL |
| content | TEXT | NULL |
| image_path | VARCHAR(255) | NULL |
| audio_path | VARCHAR(255) | NULL |
| is_read | BOOLEAN | DEFAULT false |
| is_edited | BOOLEAN | DEFAULT false |
| is_deleted | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | NULL |

### Table `message_reactions`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| message_id | BIGINT | **FK → messages.id**, CASCADE |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| reaction | VARCHAR(255) | NOT NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(message_id, user_id, reaction)`

### Table `live_sessions`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| title | VARCHAR(255) | NOT NULL |
| message | TEXT | NULL |
| status | ENUM(scheduled, live, ended) | DEFAULT live |
| stream_url | VARCHAR(255) | NULL |
| started_at | TIMESTAMP | DEFAULT CURRENT |
| ended_at | TIMESTAMP | NULL |

### Table `live_session_reminders`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| live_session_id | BIGINT | **FK → live_sessions.id**, CASCADE |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(user_id, live_session_id)`

### Table `library_lists`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| name | VARCHAR(255) | NOT NULL |
| is_private | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Table `library_list_items`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| library_list_id | BIGINT | **FK → library_lists.id**, CASCADE |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(library_list_id, sketchbook_id)`

### Table `blocked_users`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id**, CASCADE |
| blocked_id | BIGINT | **FK → users.id**, CASCADE |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

**UK composite :** `(user_id, blocked_id)`

### Diagramme MLD — Communication

```mermaid
erDiagram
    users ||--o{ conversations : "user_one_id"
    users ||--o{ conversations : "user_two_id"
    conversations ||--o{ messages : "conversation_id"
    users ||--o{ messages : "sender_id"
    messages ||--o{ messages : "reply_to_id"
    messages ||--o{ message_reactions : "message_id"
    users ||--o{ message_reactions : "user_id"
    users ||--o{ live_sessions : "user_id"
    live_sessions ||--o{ live_session_reminders : "live_session_id"
    users ||--o{ live_session_reminders : "user_id"
    users ||--o{ library_lists : "user_id"
    library_lists ||--o{ library_list_items : "library_list_id"
    sketchbooks ||--o{ library_list_items : "sketchbook_id"
    users ||--o{ blocked_users : "user_id"
    users ||--o{ blocked_users : "blocked_id"
    conversations {
        bigint id PK
        bigint user_one_id FK
        bigint user_two_id FK
        json hidden_for_ids
    }
    messages {
        bigint id PK
        bigint conversation_id FK
        bigint sender_id FK
        bigint reply_to_id FK
    }
    live_sessions {
        bigint id PK
        bigint user_id FK
        enum status
        varchar stream_url
    }
    live_session_reminders {
        bigint id PK
        bigint user_id FK
        bigint live_session_id FK
    }
    library_lists {
        bigint id PK
        bigint user_id FK
        varchar name
    }
    blocked_users {
        bigint id PK
        bigint user_id FK
        bigint blocked_id FK
    }
```

![MLD Module 4 — Communication](./Sketchify_MLD_04_Communication.png)

---

## 5. Infrastructure Laravel (hors modèle métier)

| Table | Rôle |
|-------|------|
| `sessions` | Sessions web (`id` PK, `user_id` index) |
| `password_reset_tokens` | Réinitialisation mot de passe (`email` PK) |
| `personal_access_tokens` | API Sanctum |
| `jobs`, `job_batches`, `failed_jobs` | File d'attente (IA, PDF) |
| `cache`, `cache_locks` | Cache applicatif |

---

## MLD global — schéma relationnel

```mermaid
erDiagram
    users ||--o{ sketchbooks : owns
    sketchbooks ||--o{ pages : has
    users ||--o{ purchases : buys
    users ||--o{ purchases : sells
    sketchbooks ||--o{ purchases : sold
    users ||--o{ payouts : requests
    users ||--o{ transactions : buyer
    users ||--o{ transactions : seller
    transactions ||--o{ reviews : validates
    users ||--o{ follows : follows
    users ||--o{ likes : likes
    sketchbooks ||--o{ likes : liked
    users ||--o{ comments : writes
    sketchbooks ||--o{ comments : has
    comments ||--o{ comment_reports : reported
    users ||--o{ notifications : receives
    users ||--o{ sketchbook_views : reads
    users ||--o{ conversations : chats
    conversations ||--o{ messages : contains
    messages ||--o{ message_reactions : has
    users ||--o{ live_sessions : hosts
    live_sessions ||--o{ live_session_reminders : reminded
    users ||--o{ library_lists : creates
    library_lists ||--o{ library_list_items : contains
    users ||--o{ blocked_users : blocks
```

![MLD global — Sketchify](./Sketchify_MLD.png)

---

## Correspondance MCD → MLD

| Entité MCD | Table MLD |
|------------|-----------|
| UTILISATEUR | `users` |
| CARNET | `sketchbooks` |
| PAGE | `pages` |
| JETON_EMAIL | `verification_tokens` |
| PARAMETRE | `settings` |
| ACHAT | `purchases` |
| RETRAIT | `payouts` |
| TRANSACTION | `transactions` |
| AVIS | `reviews` |
| SUIVI | `follows` |
| LIKE | `likes` |
| COMMENTAIRE | `comments` |
| LIKE_COMMENTAIRE | `comment_likes` |
| SIGNALEMENT | `comment_reports` |
| NOTIFICATION | `notifications` |
| VUE_LECTURE | `sketchbook_views` |
| CONVERSATION | `conversations` |
| MESSAGE | `messages` |
| REACTION | `message_reactions` |
| SESSION_LIVE | `live_sessions` |
| RAPPEL_LIVE | `live_session_reminders` |
| LISTE_BIBLIOTHEQUE | `library_lists` |
| ITEM_BIBLIOTHEQUE | `library_list_items` |
| BLOCAGE | `blocked_users` |
