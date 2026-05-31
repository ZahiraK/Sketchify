# MCD MERISE — Sketchify

Modèle Conceptuel de Données du projet Sketchify (22 entités métier).

> Source : modèles Eloquent `backend/app/Models/` · migrations Laravel

---

## 1. Noyau — Utilisateur · Carnet · Page

### Entités

| Entité | Identifiant | Attributs principaux |
|--------|-------------|----------------------|
| **UTILISATEUR** | id | username, email, mot_de_passe, is_artist, is_admin, is_banned, is_verified, account_plan, balance, storage_* |
| **CARNET** | id | titre, description, visibility, review_status, is_for_sale, price_personal, price_commercial, technique_tags |
| **PAGE** | id | order_index, image_url_original, image_url_processed, ai_status, is_starred, is_visible |
| **JETON_EMAIL** | id | code, expires_at |
| **PARAMETRE** | id | key, value |

### Associations

| Association | Entité 1 | Card. | Entité 2 | Card. |
|-------------|----------|-------|----------|-------|
| possède | UTILISATEUR | (1,1) | CARNET | (0,n) |
| contient | CARNET | (1,1) | PAGE | (1,n) |
| vérifie | UTILISATEUR | (1,1) | JETON_EMAIL | (0,n) |

### Diagramme

```mermaid
erDiagram
    UTILISATEUR ||--o{ CARNET : possede
    CARNET ||--|{ PAGE : contient
    UTILISATEUR ||--o{ JETON_EMAIL : verifie

    UTILISATEUR {
        bigint id PK
        string username UK
        string email UK
        boolean is_artist
        boolean is_admin
        enum account_plan
        decimal balance
    }

    CARNET {
        bigint id PK
        bigint user_id FK
        string title
        enum visibility
        enum review_status
        boolean is_for_sale
        json technique_tags
    }

    PAGE {
        bigint id PK
        bigint sketchbook_id FK
        int order_index
        string ai_status
    }

    JETON_EMAIL {
        bigint id PK
        bigint user_id FK
        string code
        datetime expires_at
    }

    PARAMETRE {
        bigint id PK
        string key UK
        text value
    }
```

**Contraintes :**
- `visibility` : public · private · unlisted
- `review_status` : pending · approved · rejected

---

## 2. Marketplace — Achat · Retrait · Avis

### Entités

| Entité | Attributs principaux |
|--------|----------------------|
| **ACHAT** | license_type, amount_paid, currency, platform_fee_pct, artist_share, download_token, token_expires_at, status |
| **RETRAIT** | amount, status, payout_email, method, paid_at |
| **AVIS** | rating, comment, created_at |

### Associations

| Association | Card. gauche | Card. droite |
|-------------|--------------|--------------|
| UTILISATEUR (acheteur) — ACHAT — CARNET | (1,1)—(0,n) | (1,1)—(0,n) |
| UTILISATEUR (artiste) — ACHAT | (1,1)—(0,n) | |
| UTILISATEUR (artiste) — RETRAIT | (1,1)—(0,n) | |
| UTILISATEUR (admin) — RETRAIT | (1,1)—(0,n) | |
| UTILISATEUR — AVIS — CARNET | (1,1)—(0,n) | (1,1)—(0,n) |

### Diagramme

```mermaid
erDiagram
    UTILISATEUR ||--o{ ACHAT : achete
    UTILISATEUR ||--o{ ACHAT : vend
    CARNET ||--o{ ACHAT : est_vendu
    UTILISATEUR ||--o{ RETRAIT : demande
    UTILISATEUR ||--o{ RETRAIT : traite
    UTILISATEUR ||--o{ AVIS : evalue
    CARNET ||--o{ AVIS : recoit

    ACHAT {
        bigint id PK
        bigint buyer_id FK
        bigint artist_id FK
        bigint sketchbook_id FK
        enum license_type
        decimal amount_paid
        string download_token UK
        enum status
    }

    RETRAIT {
        bigint id PK
        bigint artist_id FK
        bigint admin_id FK
        decimal amount
        string status
    }

    AVIS {
        bigint id PK
        bigint user_id FK
        bigint sketchbook_id FK
        int rating
        text comment
    }
```

**Contrainte :** un seul achat par triplet (acheteur, carnet, type de licence).

---

## 3. Social — Suivi · Like · Commentaire

### Entités

| Entité | Attributs |
|--------|-----------|
| **SUIVI** | follower_id, followed_id, created_at |
| **LIKE** | user_id, sketchbook_id |
| **COMMENTAIRE** | body, likes |
| **SIGNALEMENT** | reason, status, reviewed_at |
| **NOTIFICATION** | type, data (JSON), read_at |
| **VUE_LECTURE** | progress_pct, last_read_at |

### Diagramme

```mermaid
erDiagram
    UTILISATEUR ||--o{ SUIVI : suit
    UTILISATEUR ||--o{ SUIVI : est_suivi
    UTILISATEUR ||--o{ LIKE : aime
    CARNET ||--o{ LIKE : recoit
    UTILISATEUR ||--o{ COMMENTAIRE : ecrit
    CARNET ||--o{ COMMENTAIRE : a
    COMMENTAIRE ||--o{ SIGNALEMENT : signale
    UTILISATEUR ||--o{ SIGNALEMENT : reporte
    UTILISATEUR ||--o{ NOTIFICATION : recoit
    UTILISATEUR ||--o{ VUE_LECTURE : consulte
    CARNET ||--o{ VUE_LECTURE : est_vu

    SUIVI {
        bigint id PK
        bigint follower_id FK
        bigint followed_id FK
    }

    COMMENTAIRE {
        bigint id PK
        bigint user_id FK
        bigint sketchbook_id FK
        text body
    }

    SIGNALEMENT {
        bigint id PK
        bigint comment_id FK
        bigint reporter_id FK
        string status
    }
```

---

## 4. Communication — Chat · Live · Bibliothèque

### Entités

| Entité | Attributs |
|--------|-----------|
| **CONVERSATION** | user_one_id, user_two_id, hidden_for_ids |
| **MESSAGE** | content, image_path, audio_path, is_read, reply_to_id |
| **REACTION** | reaction (emoji) |
| **SESSION_LIVE** | title, status, stream_url, started_at, ended_at |
| **LISTE_BIBLIOTHEQUE** | name, is_private |
| **ITEM_BIBLIOTHEQUE** | library_list_id, sketchbook_id |
| **BLOCAGE** | user_id, blocked_id |

### Diagramme

```mermaid
erDiagram
    UTILISATEUR }o--o{ CONVERSATION : participe
    CONVERSATION ||--|{ MESSAGE : contient
    UTILISATEUR ||--o{ MESSAGE : envoie
    MESSAGE ||--o{ REACTION : a
    UTILISATEUR ||--o{ REACTION : reagit
    UTILISATEUR ||--o{ SESSION_LIVE : anime
    UTILISATEUR ||--o{ LISTE_BIBLIOTHEQUE : cree
    LISTE_BIBLIOTHEQUE ||--|{ ITEM_BIBLIOTHEQUE : contient
    CARNET ||--o{ ITEM_BIBLIOTHEQUE : reference
    UTILISATEUR ||--o{ BLOCAGE : bloque

    CONVERSATION {
        bigint id PK
        bigint user_one_id FK
        bigint user_two_id FK
        json hidden_for_ids
    }

    MESSAGE {
        bigint id PK
        bigint conversation_id FK
        bigint sender_id FK
        text content
        boolean is_read
    }

    SESSION_LIVE {
        bigint id PK
        bigint user_id FK
        enum status
        string stream_url
    }
```

---

## Vue d'ensemble (MCD global)

```mermaid
erDiagram
    UTILISATEUR ||--o{ CARNET : possede
    CARNET ||--|{ PAGE : contient
    UTILISATEUR ||--o{ ACHAT : achete
    CARNET ||--o{ ACHAT : vendu
    UTILISATEUR ||--o{ COMMENTAIRE : ecrit
    CARNET ||--o{ COMMENTAIRE : a
    UTILISATEUR ||--o{ CONVERSATION : chat
    CONVERSATION ||--|{ MESSAGE : messages
    UTILISATEUR ||--o{ SESSION_LIVE : live
    UTILISATEUR ||--o{ NOTIFICATION : notif
```

---

## Figure export (PNG)

> Aperçu GitHub / insertion rapport Word

![MCD global Sketchify](./Sketchify_MCD.png)
