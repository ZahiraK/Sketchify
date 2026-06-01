# Diagrammes de cas d'utilisation — Sketchify

Modélisation UML des interactions entre **acteurs** et le **système Sketchify**.

> **Méthode :** UML 2.x · cas d'utilisation · relations `<<include>>` / `extend`  
> **Source code :** routes Laravel `backend/routes/api.php` · pages React `frontend/src/pages/`  
> **Monnaie marketplace :** **USD** (Stripe Checkout — `config/sketchify.php`)  
> **Régénération PNG :** `python docs/diagrams/generate_diagrams.py`  
> **Sources éditables :** [`sources/`](./sources/) (PlantUML UTF-8)

---

## Acteurs

| Acteur | Description | Rôle dans Sketchify |
|--------|-------------|---------------------|
| **Visiteur** | Utilisateur non authentifié | Découvre le catalogue public, tente des actions sociales/achat (mur d'engagement) |
| **Utilisateur inscrit** | Compte validé (email + Sanctum) | Feed, bibliothèque, messagerie, follow — peut devenir **Artiste** |
| **Artiste** | `is_artist = true` | Studio, upload IA, marketplace, payouts, sessions live |
| **Acheteur** | Utilisateur qui achète une licence | Stripe Checkout, téléchargement PDF, avis vérifiés |
| **Administrateur** | `is_admin = true` | Modération, payouts, paramètres plateforme, rapports |

---

## Sommaire

| # | Diagramme | Acteur principal | Figure rapport | PNG |
|---|-----------|------------------|----------------|-----|
| 1 | [Vue d'ensemble](#1-vue-densemble) | Tous | Fig. 11 | `Sketchify_Vue_Ensemble.png` |
| 2 | [Visiteur & inscription](#2-visiteur--inscription) | Visiteur | Fig. 12 | `Sketchify_Visiteur_Inscription.png` |
| 3 | [Artiste — numérisation](#3-artiste--numérisation--carnets) | Artiste | Fig. 13 (partie 1) | `Sketchify_Artiste_Numerisation.png` |
| 4 | [Artiste — vente](#4-artiste--vente--commercial) | Artiste | Fig. 13 (partie 2) | `Sketchify_Artiste_Vente.png` |
| 5 | [Acheteur — achat](#5-acheteur--découverte--achat) | Acheteur | Fig. 14 (partie 1) | `Sketchify_Acheteur_Achat.png` |
| 6 | [Social & communauté](#6-social--communauté) | Utilisateur connecté | Fig. 14 (partie 2) | `Sketchify_Social_Communaute.png` |
| 7 | [Administration](#7-administration--modération) | Administrateur | Fig. 14 (partie 3) | `Sketchify_Administration.png` |

---

## 1. Vue d'ensemble

**Objectif :** cartographier tous les cas d'utilisation par acteur et par module fonctionnel (portail, auth, studio, marketplace, social, admin).

**Packages fonctionnels :**

| Package | Cas d'utilisation clés |
|---------|------------------------|
| Portail public | Consulter landing, marketplace, profils artistes |
| Authentification | S'inscrire, se connecter (email / Google), devenir artiste |
| Studio créatif | Créer carnet, upload IA, configurer visibilité |
| Marketplace | Acheter licence Stripe, télécharger PDF, noter |
| Communauté | Follow, likes, messagerie, bibliothèque |
| Administration | Modérer, gérer utilisateurs, payouts |

**Relation notable :** `Utilisateur inscrit` → `<<devient>>` → `Artiste` (onboarding ou premier carnet).

![Vue d'ensemble des cas d'utilisation](./Sketchify_Vue_Ensemble.png)

**Source PlantUML :** [`sources/Sketchify_Vue_Ensemble.puml`](./sources/Sketchify_Vue_Ensemble.puml)

---

## 2. Visiteur & inscription

**Objectif :** parcours visiteur anonyme jusqu'à la création de compte ou connexion.

### Cas d'utilisation

| ID | Cas | Description |
|----|-----|-------------|
| UC-V1 | Consulter page d'accueil | Landing publique, CTA inscription |
| UC-V2 | Parcourir marketplace | Catalogue sans compte |
| UC-V3 | Feuilleter carnets publics | Flipbook / aperçu |
| UC-V4 | Tenter de liker / commenter / acheter | **Mur d'engagement** → pop-up inscription |
| UC-V5 | Choisir type de compte | Visiteur ou futur artiste |
| UC-V6 | Valider email (code 6 chiffres) | `VerificationToken` |
| UC-V7 | Se connecter (email / Google) | Sanctum + OAuth |
| UC-V8 | Réinitialiser mot de passe | Email reset |

### Relations

| Source | Cible | Type |
|--------|-------|------|
| Tenter liker/commenter/acheter | Voir pop-up inscription | `déclenche` |
| Choisir type de compte → … → Accéder dashboard | Chaîne inscription | `<<include>>` |

![Cas d'utilisation Visiteur & Inscription](./Sketchify_Visiteur_Inscription.png)

**Source PlantUML :** [`sources/Sketchify_Visiteur_Inscription.puml`](./sources/Sketchify_Visiteur_Inscription.puml)

---

## 3. Artiste — numérisation & carnets

**Objectif :** wizard studio — de la photo papier au carnet numérique validé par IA.

### Packages

| Package | Cas d'utilisation |
|---------|-------------------|
| **Pipeline IA** | Upload pages, validation Gemini (`/analyze`), tags (`/tags`), statut `ai_status` |
| **Organisation** | Nommer, réorganiser (drag & drop), couverture, tags, archiver |
| **Publication** | Visibilité (public / privé / unlisted), publier, lister marketplace |

### Pipeline IA (note métier)

1. Validation artwork (`POST /analyze`) — rejet si non artistique (422)
2. Job `ProcessSketchbookPageJob` — tags techniques Gemini
3. Modération admin si `review_status = pending`

### Tarification

| Cas | Détail |
|-----|--------|
| Définir prix (personal / commercial **USD**) | Aligné Stripe — pas de MAD |

![Cas d'utilisation Artiste — Numérisation](./Sketchify_Artiste_Numerisation.png)

**Source PlantUML :** [`sources/Sketchify_Artiste_Numerisation.puml`](./sources/Sketchify_Artiste_Numerisation.puml)

---

## 4. Artiste — vente & commercial

**Objectif :** monétisation — listing marketplace, plans Basic/Pro, revenus et payouts.

### Cas d'utilisation

| ID | Cas | Description |
|----|-----|-------------|
| UC-A1 | Activer vente sur un carnet | `is_for_sale`, prix personal/commercial |
| UC-A2 | Définir prix en **USD** | `price_personal`, `price_commercial` |
| UC-A3 | Gérer listings marketplace | list / unlist |
| UC-A4 | Souscrire Sketchify Pro | Stripe subscription |
| UC-A5 | Recevoir notification d'achat | `sale_success` notification |
| UC-A6 | Demander payout | Retrait solde artiste |
| UC-A7 | Répondre aux messages | Studio Inbox |
| UC-A8 | Consulter notes & avis | Réputation |

### Types de licence

| Type | Usage |
|------|-------|
| **Personal** | Usage privé, étude, fan art non commercial |
| **Commercial** | Client payant, publicité, production pro |

**Commission plateforme :** Basic 15 % · Pro 10 % (voir `PlanConfig`).

![Cas d'utilisation Artiste — Vente](./Sketchify_Artiste_Vente.png)

**Source PlantUML :** [`sources/Sketchify_Artiste_Vente.puml`](./sources/Sketchify_Artiste_Vente.puml)

---

## 5. Acheteur — découverte & achat

**Objectif :** parcours marketplace — découverte → Stripe Checkout → téléchargement sécurisé.

### Processus achat

| Étape | Cas | Backend |
|-------|-----|---------|
| 1 | Consulter fiche carnet | `GET /api/marketplace/...` |
| 2 | Choisir licence (personal / commercial) | — |
| 3 | Payer via Stripe Checkout | `POST /api/marketplace/checkout` |
| 4 | Télécharger PDF HD (token 72 h) | `GET /api/download/{token}` |
| 5 | Noter l'artiste (1–5 étoiles) | Acheteur vérifié uniquement |

### Relations

| Source | Cible | Type |
|--------|-------|------|
| Payer Stripe | Télécharger PDF | `débloque` |
| Télécharger PDF | Noter artiste | `permet` (si acheteur vérifié) |

![Cas d'utilisation Acheteur — Achat](./Sketchify_Acheteur_Achat.png)

**Source PlantUML :** [`sources/Sketchify_Acheteur_Achat.puml`](./sources/Sketchify_Acheteur_Achat.puml)

---

## 6. Social & communauté

**Objectif :** engagement — follow, likes, commentaires, messagerie, bibliothèque, live.

### Notifications générées

| Événement | Type notification |
|-----------|-------------------|
| Nouveau follower | `new_follower` |
| Like sur carnet | `sketchbook_like` |
| Nouveau commentaire | — |
| Message privé | `new_message` |
| Vente réalisée | `sale_success` |
| Session live planifiée | `live_start` |

### Messagerie

- Texte, image, audio · réactions emoji · blocage utilisateur
- MVP : polling · Reverb prévu (composer)

![Cas d'utilisation Social & Communauté](./Sketchify_Social_Communaute.png)

**Source PlantUML :** [`sources/Sketchify_Social_Communaute.puml`](./sources/Sketchify_Social_Communaute.puml)

---

## 7. Administration & modération

**Objectif :** gouvernance plateforme — utilisateurs, contenu, marketplace, IA.

### Modules admin

| Module | Cas d'utilisation |
|--------|-------------------|
| Modération sociale | Avis suspects, commentaires, signalements |
| Gestion utilisateurs | Ban, vérifier artiste (`is_verified`) |
| Modération contenu | Approuver/rejeter carnets, file IA |
| Supervision | Payouts, frais marketplace, rapports CSV |

### Détection avis suspects

- Notation extrême (1 ou 5) · avis génériques · patterns · vérification achat associé

![Cas d'utilisation Administration](./Sketchify_Administration.png)

**Source PlantUML :** [`sources/Sketchify_Administration.puml`](./sources/Sketchify_Administration.puml)

---

## Correspondance code

| Cas d'utilisation | Route / composant principal |
|-------------------|----------------------------|
| Inscription | `POST /api/auth/register` |
| Validation IA | `ProcessSketchbookPageJob` + FastAPI `/analyze`, `/tags` |
| Checkout | `POST /api/marketplace/checkout` → Stripe |
| Fulfillment | `FulfillPurchase` (webhook) |
| Messagerie | `ChatController`, polling `/api/conversations` |
| Admin modération | `/admin/sketchbooks`, `/admin/comments` |

---

## Fichiers du dossier

| Fichier | Rôle |
|---------|------|
| `USE_CASES.md` | Ce document (documentation + figures) |
| `Sketchify_*.png` | Figures haute résolution (rapport Word) |
| `sources/*.puml` | Sources PlantUML éditables (UTF-8) |
| `README.md` | Index du dossier |
