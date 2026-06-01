# MCD MERISE — Sketchify

Modèle Conceptuel de Données — **22 entités métier** en français, associations nommées, cardinalités.

> **Niveau conceptuel MERISE** — pas de tables SQL, pas de PK/FK techniques, pas de types SGBD.  
> Voir [MLD](./MLD.md) (tables) et [MPD](./MPD.md) (MySQL + contraintes).  
> Source : modèles Eloquent `backend/app/Models/` · migrations Laravel  
> **Figure rapport (Fig. 24) :** [`Sketchify_MCD.png`](./Sketchify_MCD.png) · modules `Sketchify_MCD_01..04_*.png`  
> Sources PlantUML : [`sources/mcd/`](./sources/mcd/)

---

## 1. Noyau — Utilisateur · Carnet · Page

### Entités

| Entité | Identifiant | Attributs principaux |
|--------|-------------|----------------------|
| **UTILISATEUR** | id | nom_utilisateur, email, mot_de_passe, est_artiste, est_admin, est_banni, est_verifie, plan_compte, solde |
| **CARNET** | id | titre, description, visibilite, statut_moderation, en_vente, prix_personnel, prix_commercial, tags_techniques |
| **PAGE** | id | ordre, url_image_originale, url_image_traitee, statut_ia, est_favori, est_visible |
| **JETON_EMAIL** | id | code, date_expiration |
| **PARAMETRE** | id | cle, valeur |

### Associations

| Association | Entité 1 | Card. | Entité 2 | Card. |
|-------------|----------|-------|----------|-------|
| possède | UTILISATEUR | (1,1) | CARNET | (0,n) |
| contient | CARNET | (1,1) | PAGE | (1,n) |
| vérifie | UTILISATEUR | (1,1) | JETON_EMAIL | (0,n) |

### Diagramme

> **Niveau conceptuel MERISE** — entités métier en français, associations nommées, **sans clés SQL ni types SGBD**.  
> Figure PNG : [`Sketchify_MCD.png`](./Sketchify_MCD.png) (source PlantUML [`sources/mcd/`](./sources/mcd/))

```mermaid
erDiagram
    UTILISATEUR ||--o{ CARNET : possède
    CARNET ||--|{ PAGE : contient
    UTILISATEUR ||--o{ JETON_EMAIL : vérifie

    UTILISATEUR {
        identifiant
        nom_utilisateur
        email
        est_artiste
        plan_compte
        solde
    }

    CARNET {
        identifiant
        titre
        visibilite
        statut_moderation
        en_vente
        tags_techniques
    }

    PAGE {
        identifiant
        ordre
        url_image
        statut_ia
    }

    JETON_EMAIL {
        identifiant
        code
        date_expiration
    }

    PARAMETRE {
        identifiant
        cle
        valeur
    }
```

![MCD Module 1 — Noyau](./Sketchify_MCD_01_Noyau.png)

**Contraintes :**
- `visibility` : public · private · unlisted
- `review_status` : pending · approved · rejected

---

## 2. Marketplace — Achat · Retrait · Avis

### Entités

| Entité | Attributs principaux |
|--------|----------------------|
| **ACHAT** | type_licence, montant_paye, devise (USD), commission_plateforme, part_artiste, jeton_telechargement, statut |
| **RETRAIT** | montant, statut, email_payout, methode, date_paiement |
| **AVIS** | note, commentaire, date_creation |

### Associations

| Association | Card. gauche | Card. droite |
|-------------|--------------|--------------|
| UTILISATEUR (acheteur) — ACHAT — CARNET | (1,1)—(0,n) | (1,1)—(0,n) |
| UTILISATEUR (artiste) — ACHAT | (1,1)—(0,n) | |
| UTILISATEUR (artiste) — RETRAIT | (1,1)—(0,n) | |
| UTILISATEUR (admin) — RETRAIT | (1,1)—(0,n) | |
| UTILISATEUR — AVIS — CARNET | (1,1)—(0,n) | (1,1)—(0,n) |

### Diagramme

> **Niveau conceptuel** — pas de clés SQL. Figure : [`Sketchify_MCD_02_Marketplace.png`](./Sketchify_MCD_02_Marketplace.png)

```mermaid
erDiagram
    UTILISATEUR ||--o{ ACHAT : achete
    UTILISATEUR ||--o{ ACHAT : vend
    CARNET ||--o{ ACHAT : est_vendu
    UTILISATEUR ||--o{ RETRAIT : demande
    UTILISATEUR ||--o{ RETRAIT : traite
    UTILISATEUR ||--o{ AVIS : évalue
    CARNET ||--o{ AVIS : recoit

    ACHAT {
        identifiant
        type_licence
        montant_paye
        devise
        commission_plateforme
        part_artiste
        jeton_telechargement
        statut
    }

    RETRAIT {
        identifiant
        montant
        statut
        email_payout
        date_paiement
    }

    AVIS {
        identifiant
        note
        commentaire
        date_creation
    }
```

![MCD Module 2 — Marketplace](./Sketchify_MCD_02_Marketplace.png)

**Contrainte :** un seul achat par triplet (acheteur, carnet, type de licence). **Devise : USD** (Stripe Checkout).

---

## 3. Social — Suivi · Like · Commentaire

### Entités

| Entité | Attributs |
|--------|-----------|
| **SUIVI** | date_creation |
| **LIKE** | date_creation |
| **COMMENTAIRE** | contenu, nombre_likes |
| **SIGNALEMENT** | motif, statut, date_revue |
| **NOTIFICATION** | type, donnees, date_lecture |
| **VUE_LECTURE** | progression, date_derniere_lecture |

### Diagramme

> Figure : [`Sketchify_MCD_03_Social.png`](./Sketchify_MCD_03_Social.png)

```mermaid
erDiagram
    UTILISATEUR ||--o{ SUIVI : suit
    UTILISATEUR ||--o{ SUIVI : est_suivi
    UTILISATEUR ||--o{ LIKE : aime
    CARNET ||--o{ LIKE : recoit
    UTILISATEUR ||--o{ COMMENTAIRE : écrit
    CARNET ||--o{ COMMENTAIRE : a
    COMMENTAIRE ||--o{ SIGNALEMENT : signale
    UTILISATEUR ||--o{ SIGNALEMENT : reporte
    UTILISATEUR ||--o{ NOTIFICATION : recoit
    UTILISATEUR ||--o{ VUE_LECTURE : consulte
    CARNET ||--o{ VUE_LECTURE : est_vu

    SUIVI {
        identifiant
        date_creation
    }

    COMMENTAIRE {
        identifiant
        contenu
        nombre_likes
    }

    SIGNALEMENT {
        identifiant
        motif
        statut
    }
```

![MCD Module 3 — Social](./Sketchify_MCD_03_Social.png)

---

## 4. Communication — Chat · Live · Bibliothèque

### Entités

| Entité | Attributs |
|--------|-----------|
| **CONVERSATION** | participants_masques |
| **MESSAGE** | contenu, chemin_image, chemin_audio, est_lu, reponse_a |
| **REACTION** | emoji |
| **SESSION_LIVE** | titre, statut, url_stream, date_debut, date_fin |
| **LISTE_BIBLIOTHEQUE** | nom, est_privee |
| **ITEM_BIBLIOTHEQUE** | reference_carnet |
| **BLOCAGE** | date_creation |

### Diagramme

> Figure : [`Sketchify_MCD_04_Communication.png`](./Sketchify_MCD_04_Communication.png)

```mermaid
erDiagram
    UTILISATEUR }o--o{ CONVERSATION : participe
    CONVERSATION ||--|{ MESSAGE : contient
    UTILISATEUR ||--o{ MESSAGE : envoie
    MESSAGE ||--o{ REACTION : a
    UTILISATEUR ||--o{ REACTION : réagit
    UTILISATEUR ||--o{ SESSION_LIVE : anime
    UTILISATEUR ||--o{ LISTE_BIBLIOTHEQUE : crée
    LISTE_BIBLIOTHEQUE ||--|{ ITEM_BIBLIOTHEQUE : contient
    CARNET ||--o{ ITEM_BIBLIOTHEQUE : reference
    UTILISATEUR ||--o{ BLOCAGE : bloque

    CONVERSATION {
        identifiant
        participants_masques
    }

    MESSAGE {
        identifiant
        contenu
        chemin_image
        chemin_audio
        est_lu
    }

    SESSION_LIVE {
        identifiant
        titre
        statut
        url_stream
    }
```

![MCD Module 4 — Communication](./Sketchify_MCD_04_Communication.png)

---

## Vue d'ensemble (MCD global)

> Figure rapport **Fig. 24** : [`Sketchify_MCD.png`](./Sketchify_MCD.png)

```mermaid
erDiagram
    UTILISATEUR ||--o{ CARNET : possède
    CARNET ||--|{ PAGE : contient
    UTILISATEUR ||--o{ ACHAT : achete
    CARNET ||--o{ ACHAT : vendu
    UTILISATEUR ||--o{ COMMENTAIRE : écrit
    CARNET ||--o{ COMMENTAIRE : a
    UTILISATEUR ||--o{ CONVERSATION : chat
    CONVERSATION ||--|{ MESSAGE : messages
    UTILISATEUR ||--o{ SESSION_LIVE : live
    UTILISATEUR ||--o{ NOTIFICATION : notif
```

![MCD global — Sketchify](./Sketchify_MCD.png)
