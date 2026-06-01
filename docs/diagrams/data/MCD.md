# MCD MERISE — Sketchify

Modèle Conceptuel de Données — **22 entités métier**, associations nommées et cardinalités MERISE.

| Niveau | Fichier | Contenu |
|--------|---------|---------|
| **MCD** (ce document) | `MCD.md` | Entités **françaises**, associations métier — **sans SQL** |
| MLD | [MLD.md](./MLD.md) | Tables `users`, `sketchbooks`… + PK/FK |
| MPD | [MPD.md](./MPD.md) | Types MySQL, index, `ON DELETE` |

> Source : `backend/app/Models/` · `backend/database/migrations/`  
> Figures PNG : générées depuis [`sources/mcd/`](./sources/mcd/) via `python docs/diagrams/generate_diagrams.py`

---

## Sommaire

| Module | Domaine | Entités | Figure PNG |
|--------|---------|---------|------------|
| [Global](#vue-densemble) | Toutes | 17 entités principales | `Sketchify_MCD.png` |
| [1](#module-1--noyau) | Studio | UTILISATEUR, CARNET, PAGE, JETON_EMAIL, PARAMETRE | `Sketchify_MCD_01_Noyau.png` |
| [2](#module-2--marketplace) | Marketplace | ACHAT, RETRAIT, AVIS | `Sketchify_MCD_02_Marketplace.png` |
| [3](#module-3--social) | Social | SUIVI, LIKE, COMMENTAIRE, SIGNALEMENT, NOTIFICATION, VUE_LECTURE | `Sketchify_MCD_03_Social.png` |
| [4](#module-4--communication) | Communication | CONVERSATION, MESSAGE, REACTION, SESSION_LIVE, LISTE_BIBLIOTHEQUE, ITEM_BIBLIOTHEQUE, BLOCAGE | `Sketchify_MCD_04_Communication.png` |

---

## Vue d'ensemble

Schéma conceptuel global — entités et associations principales du projet.

![MCD global — Sketchify](./Sketchify_MCD.png)

| Association | De | Cardinalité | Vers |
|-------------|-----|-------------|------|
| possède | UTILISATEUR | (1,1) — (0,n) | CARNET |
| contient | CARNET | (1,1) — (1,n) | PAGE |
| achète / vend | UTILISATEUR | (1,1) — (0,n) | ACHAT |
| écrit | UTILISATEUR | (1,1) — (0,n) | COMMENTAIRE |
| participe | UTILISATEUR | (0,n) — (0,n) | CONVERSATION |
| anime | UTILISATEUR | (1,1) — (0,n) | SESSION_LIVE |

> **Figure rapport Fig. 24** — insérer `Sketchify_MCD.png` dans le Word.

---

## Module 1 — Noyau

Utilisateur, carnet de croquis, pages numérisées, vérification email et paramètres plateforme.

### Entités

| Entité | Attributs principaux |
|--------|----------------------|
| **UTILISATEUR** | nom_utilisateur, email, mot_de_passe, est_artiste, est_admin, est_banni, est_verifie, plan_compte, solde |
| **CARNET** | titre, description, visibilite, statut_moderation, en_vente, prix_personnel, prix_commercial, tags_techniques |
| **PAGE** | ordre, url_image_originale, url_image_traitee, statut_ia, est_favori, est_visible |
| **JETON_EMAIL** | code, date_expiration |
| **PARAMETRE** | cle, valeur |

### Associations

| Association | Entité 1 | Card. | Entité 2 | Card. |
|-------------|----------|-------|----------|-------|
| possède | UTILISATEUR | (1,1) | CARNET | (0,n) |
| contient | CARNET | (1,1) | PAGE | (1,n) |
| vérifie | UTILISATEUR | (1,1) | JETON_EMAIL | (0,n) |

### Règles métier

- **visibilite** du carnet : `public` · `prive` · `non_liste`
- **statut_moderation** : `en_attente` · `approuve` · `rejete`

![MCD Module 1 — Noyau](./Sketchify_MCD_01_Noyau.png)

---

## Module 2 — Marketplace

Achats de licences, retraits artistes et avis acheteurs vérifiés.

### Entités

| Entité | Attributs principaux |
|--------|----------------------|
| **ACHAT** | type_licence, montant_paye, devise, commission_plateforme, part_artiste, jeton_telechargement, statut |
| **RETRAIT** | montant, statut, email_payout, methode, date_paiement |
| **AVIS** | note, commentaire, date_creation |

### Associations

| Association | Entité 1 | Card. | Entité 2 | Card. |
|-------------|----------|-------|----------|-------|
| achète | UTILISATEUR (acheteur) | (1,1) | ACHAT | (0,n) |
| vend | UTILISATEUR (artiste) | (1,1) | ACHAT | (0,n) |
| est_vendu | CARNET | (1,1) | ACHAT | (0,n) |
| demande | UTILISATEUR (artiste) | (1,1) | RETRAIT | (0,n) |
| traite | UTILISATEUR (admin) | (1,1) | RETRAIT | (0,n) |
| évalue | UTILISATEUR | (1,1) | AVIS | (0,n) |
| reçoit | CARNET | (1,1) | AVIS | (0,n) |

### Règles métier

- Un seul **ACHAT** par triplet (acheteur, carnet, type de licence).
- **Devise** : USD (Stripe Checkout — voir `config/sketchify.php`).
- **type_licence** : `personal` · `commercial`.

![MCD Module 2 — Marketplace](./Sketchify_MCD_02_Marketplace.png)

---

## Module 3 — Social

Suivi d'artistes, likes, commentaires, signalements, notifications et progression de lecture.

### Entités

| Entité | Attributs principaux |
|--------|----------------------|
| **SUIVI** | date_creation |
| **LIKE** | date_creation |
| **COMMENTAIRE** | contenu, nombre_likes |
| **SIGNALEMENT** | motif, statut, date_revue |
| **NOTIFICATION** | type, donnees, date_lecture |
| **VUE_LECTURE** | progression, date_derniere_lecture |

### Associations

| Association | Entité 1 | Card. | Entité 2 | Card. |
|-------------|----------|-------|----------|-------|
| suit | UTILISATEUR | (1,1) | SUIVI | (0,n) |
| est_suivi | UTILISATEUR | (1,1) | SUIVI | (0,n) |
| aime | UTILISATEUR | (1,1) | LIKE | (0,n) |
| reçoit | CARNET | (1,1) | LIKE | (0,n) |
| écrit | UTILISATEUR | (1,1) | COMMENTAIRE | (0,n) |
| a | CARNET | (1,1) | COMMENTAIRE | (0,n) |
| signale | COMMENTAIRE | (1,1) | SIGNALEMENT | (0,n) |
| reporte | UTILISATEUR | (1,1) | SIGNALEMENT | (0,n) |
| reçoit | UTILISATEUR | (1,1) | NOTIFICATION | (0,n) |
| consulte | UTILISATEUR | (1,1) | VUE_LECTURE | (0,n) |
| est_vu | CARNET | (1,1) | VUE_LECTURE | (0,n) |

![MCD Module 3 — Social](./Sketchify_MCD_03_Social.png)

---

## Module 4 — Communication

Messagerie privée, réactions, sessions live, listes bibliothèque et blocage.

### Entités

| Entité | Attributs principaux |
|--------|----------------------|
| **CONVERSATION** | participants_masques |
| **MESSAGE** | contenu, chemin_image, chemin_audio, est_lu, reponse_a |
| **REACTION** | emoji |
| **SESSION_LIVE** | titre, statut, url_stream, date_debut, date_fin |
| **LISTE_BIBLIOTHEQUE** | nom, est_privee |
| **ITEM_BIBLIOTHEQUE** | reference_carnet |
| **BLOCAGE** | date_creation |

### Associations

| Association | Entité 1 | Card. | Entité 2 | Card. |
|-------------|----------|-------|----------|-------|
| participe | UTILISATEUR | (0,n) | CONVERSATION | (0,n) |
| contient | CONVERSATION | (1,1) | MESSAGE | (1,n) |
| envoie | UTILISATEUR | (1,1) | MESSAGE | (0,n) |
| a | MESSAGE | (1,1) | REACTION | (0,n) |
| réagit | UTILISATEUR | (1,1) | REACTION | (0,n) |
| anime | UTILISATEUR | (1,1) | SESSION_LIVE | (0,n) |
| crée | UTILISATEUR | (1,1) | LISTE_BIBLIOTHEQUE | (0,n) |
| contient | LISTE_BIBLIOTHEQUE | (1,1) | ITEM_BIBLIOTHEQUE | (1,n) |
| référence | CARNET | (0,n) | ITEM_BIBLIOTHEQUE | (0,n) |
| bloque | UTILISATEUR | (1,1) | BLOCAGE | (0,n) |

![MCD Module 4 — Communication](./Sketchify_MCD_04_Communication.png)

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
| AVIS | `reviews` |
| SUIVI | `follows` |
| LIKE | `likes` |
| COMMENTAIRE | `comments` |
| SIGNALEMENT | `comment_reports` |
| NOTIFICATION | `notifications` |
| VUE_LECTURE | `sketchbook_views` |
| CONVERSATION | `conversations` |
| MESSAGE | `messages` |
| REACTION | `message_reactions` |
| SESSION_LIVE | `live_sessions` |
| LISTE_BIBLIOTHEQUE | `library_lists` |
| ITEM_BIBLIOTHEQUE | `library_list_items` |
| BLOCAGE | `blocked_users` |

Détail des colonnes : voir [MLD.md](./MLD.md).
