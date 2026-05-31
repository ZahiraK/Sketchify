# MLD MERISE — Sketchify

Modèle Logique de Données — tables SQL, clés primaires (PK), étrangères (FK) et unicité (UK).

> Implémentation : `backend/database/migrations/` · SQLite (dev) / MySQL (prod)

---

## 1. Noyau

### Table `users`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK**, auto_increment |
| username | VARCHAR(50) | **UK**, NOT NULL |
| email | VARCHAR(100) | **UK**, NOT NULL |
| password | VARCHAR(255) | NOT NULL |
| display_name | VARCHAR(255) | NULL |
| is_artist | BOOLEAN | DEFAULT false |
| is_admin | BOOLEAN | DEFAULT false |
| is_banned | BOOLEAN | DEFAULT false |
| is_verified | BOOLEAN | DEFAULT false |
| account_plan | ENUM(free, premium) | DEFAULT free |
| balance | DECIMAL(10,2) | DEFAULT 0 |
| storage_limit_mb | INT | DEFAULT 500 |
| storage_used_mb | INT | DEFAULT 0 |
| stripe_customer_id | VARCHAR(255) | NULL |
| payout_email | VARCHAR(255) | NULL |
| marketplace_listings_count | INT | DEFAULT 0 |
| bio | TEXT | NULL |
| avatar_url | VARCHAR(255) | NULL |
| social_links | JSON | NULL |
| studio_name | VARCHAR(255) | NULL |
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
| visibility | ENUM(public, private, unlisted) | DEFAULT private |
| review_status | ENUM(pending, approved, rejected) | DEFAULT pending |
| is_for_sale | BOOLEAN | DEFAULT false |
| price_personal | DECIMAL(10,2) | NULL |
| price_commercial | DECIMAL(10,2) | NULL |
| is_archived | BOOLEAN | DEFAULT false |
| allow_comments | BOOLEAN | DEFAULT true |
| total_sales | INT | DEFAULT 0 |
| views_count | BIGINT | DEFAULT 0 |
| likes_count | BIGINT | DEFAULT 0 |
| admin_hidden_reason | TEXT | NULL |
| admin_hidden_at | TIMESTAMP | NULL |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Table `pages`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id**, CASCADE |
| order_index | INT | NOT NULL |
| image_url_original | VARCHAR(255) | |
| image_url_processed | VARCHAR(255) | NULL |
| image_url_thumbnail | VARCHAR(255) | NULL |
| ai_status | VARCHAR(50) | NULL |
| ai_failure_reason | TEXT | NULL |
| is_starred | BOOLEAN | DEFAULT false |
| is_preview_ready | BOOLEAN | DEFAULT false |
| is_visible | BOOLEAN | DEFAULT true |
| created_at | TIMESTAMP | |

### Table `verification_tokens`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| code | VARCHAR(6) | NOT NULL |
| expires_at | TIMESTAMP | NOT NULL |

### Table `settings`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| key | VARCHAR(255) | **UK** |
| value | TEXT | |

### Relations (noyau)

```mermaid
erDiagram
    users ||--o{ sketchbooks : "user_id"
    sketchbooks ||--o{ pages : "sketchbook_id"
    users ||--o{ verification_tokens : "user_id"
```

---

## 2. Marketplace

### Table `purchases`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| buyer_id | BIGINT | **FK → users.id** |
| artist_id | BIGINT | **FK → users.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| license_type | ENUM(personal, commercial) | NOT NULL |
| amount_paid | DECIMAL(8,2) | NOT NULL |
| currency | CHAR(3) | DEFAULT mad |
| platform_fee_pct | SMALLINT | NOT NULL |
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
| artist_id | BIGINT | **FK → users.id** |
| admin_id | BIGINT | **FK → users.id**, NULL |
| amount | DECIMAL(10,2) | NOT NULL |
| status | VARCHAR(50) | |
| payout_email | VARCHAR(255) | |
| method | VARCHAR(50) | NULL |
| notes | TEXT | NULL |
| paid_at | TIMESTAMP | NULL |

### Table `reviews`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| transaction_id | BIGINT | **FK**, NULL |
| rating | INT | NOT NULL |
| comment | TEXT | NULL |
| created_at | TIMESTAMP | |

---

## 3. Social

### Table `follows`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| follower_id | BIGINT | **FK → users.id** |
| followed_id | BIGINT | **FK → users.id** |
| created_at | TIMESTAMP | |

### Table `likes`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| created_at | TIMESTAMP | |

### Table `comments`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| body | TEXT | NOT NULL |
| likes | INT | DEFAULT 0 |
| created_at | TIMESTAMP | |

### Table `comment_reports`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| comment_id | BIGINT | **FK → comments.id** |
| reporter_id | BIGINT | **FK → users.id** |
| reviewed_by | BIGINT | **FK → users.id**, NULL |
| reason | TEXT | |
| status | VARCHAR(50) | DEFAULT pending |
| reviewed_at | TIMESTAMP | NULL |

### Table `notifications`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| type | VARCHAR(100) | NOT NULL |
| data | JSON | NULL |
| read_at | TIMESTAMP | NULL |
| created_at | TIMESTAMP | |

### Table `sketchbook_views`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| last_page_id | BIGINT | **FK → pages.id**, NULL |
| progress_pct | INT | DEFAULT 0 |
| last_read_at | TIMESTAMP | |

---

## 4. Communication

### Table `conversations`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_one_id | BIGINT | **FK → users.id** |
| user_two_id | BIGINT | **FK → users.id** |
| hidden_for_ids | JSON | NULL |
| updated_at | TIMESTAMP | |

### Table `messages`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| conversation_id | BIGINT | **FK → conversations.id** |
| sender_id | BIGINT | **FK → users.id** |
| reply_to_id | BIGINT | **FK → messages.id**, NULL |
| content | TEXT | NULL |
| image_path | VARCHAR(255) | NULL |
| audio_path | VARCHAR(255) | NULL |
| is_read | BOOLEAN | DEFAULT false |
| is_edited | BOOLEAN | DEFAULT false |
| is_deleted | BOOLEAN | DEFAULT false |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

### Table `message_reactions`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| message_id | BIGINT | **FK → messages.id** |
| user_id | BIGINT | **FK → users.id** |
| reaction | VARCHAR(50) | NOT NULL |

### Table `live_sessions`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| title | VARCHAR(255) | |
| message | TEXT | NULL |
| status | ENUM(scheduled, live, ended) | |
| stream_url | VARCHAR(255) | NULL |
| started_at | TIMESTAMP | NULL |
| ended_at | TIMESTAMP | NULL |

### Table `library_lists`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| name | VARCHAR(255) | NOT NULL |
| is_private | BOOLEAN | DEFAULT false |

### Table `library_list_items`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| library_list_id | BIGINT | **FK → library_lists.id** |
| sketchbook_id | BIGINT | **FK → sketchbooks.id** |
| created_at | TIMESTAMP | |

### Table `blocked_users`

| Colonne | Type | Contrainte |
|---------|------|------------|
| id | BIGINT | **PK** |
| user_id | BIGINT | **FK → users.id** |
| blocked_id | BIGINT | **FK → users.id** |
| created_at | TIMESTAMP | |

---

## MLD global — schéma relationnel

```mermaid
erDiagram
    users ||--o{ sketchbooks : owns
    sketchbooks ||--o{ pages : has
    users ||--o{ purchases : buys
    users ||--o{ purchases : sells
    sketchbooks ||--o{ purchases : sold
    users ||--o{ follows : follows
    users ||--o{ likes : likes
    sketchbooks ||--o{ likes : liked
    users ||--o{ comments : writes
    sketchbooks ||--o{ comments : has
    users ||--o{ conversations : chats
    conversations ||--o{ messages : contains
    users ||--o{ live_sessions : hosts
    users ||--o{ payouts : requests
    users ||--o{ notifications : receives
```

---

## Correspondance MCD → MLD

| Entité MCD | Table MLD |
|------------|-----------|
| UTILISATEUR | users |
| CARNET | sketchbooks |
| PAGE | pages |
| ACHAT | purchases |
| RETRAIT | payouts |
| SUIVI | follows |
| LIKE | likes |
| COMMENTAIRE | comments |
| SIGNALEMENT | comment_reports |
| AVIS | reviews |
| SESSION_LIVE | live_sessions |
| CONVERSATION | conversations |
| MESSAGE | messages |
| REACTION | message_reactions |
| NOTIFICATION | notifications |
| LISTE_BIBLIOTHEQUE | library_lists |
| ITEM_BIBLIOTHEQUE | library_list_items |
| VUE_LECTURE | sketchbook_views |
| BLOCAGE | blocked_users |
| JETON_EMAIL | verification_tokens |
| PARAMETRE | settings |

---

## Figure export (PNG)

> Aperçu GitHub / insertion rapport Word

![MLD global Sketchify](./Sketchify_MLD.png)
