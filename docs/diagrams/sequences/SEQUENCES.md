# Diagrammes de séquence — Sketchify

Interactions temporelles entre acteurs, frontend React, backend Laravel, microservice IA, Stripe et Reverb.

> **Format :** UML séquence · figures PNG pour le rapport PFE

---

## Sommaire

| # | Scénario | Figure |
|---|----------|--------|
| 1 | Achat & téléchargement sécurisé | [§1](#1-achat--téléchargement-sécurisé) |
| 2 | Numérisation IA (asynchrone) | [§2](#2-numérisation-ia-asynchrone) |
| 3 | Signalement & modération | [§3](#3-signalement--modération) |
| 4 | Messagerie temps réel | [§4](#4-messagerie-temps-réel) |

---

## 1. Achat & téléchargement sécurisé

Flux complet : sélection d'une licence → Stripe Checkout → webhook `FulfillPurchase` → génération PDF/c certificat → token de téléchargement expirant après 72 h.

**Composants :** Acheteur · React · Laravel · Stripe · Jobs queue

![Séquence Achat & téléchargement](./Sketchify_Sequence_Achat.png)

---

## 2. Numérisation IA (asynchrone)

Upload d'une page de carnet → validation artwork (`/analyze`) → job `ProcessSketchbookPageJob` → génération tags (`/tags`) → mise à jour `ai_status` et `technique_tags`.

**Composants :** Artiste · Laravel · FastAPI/Gemini · Queue Redis

![Séquence Numérisation IA](./Sketchify_Sequence_IA.png)

---

## 3. Signalement & modération

Signalement d'un commentaire → file admin → décision (masquer / bannir / rejeter) → notification utilisateur.

**Composants :** Utilisateur · Admin · Laravel · Notifications

![Séquence Modération](./Sketchify_Sequence_Moderation.png)

---

## 4. Messagerie temps réel

Ouverture conversation → envoi message (texte / image / audio) → broadcast `MessageSent` via Reverb → réception côté destinataire (polling MVP).

**Composants :** Utilisateur · ChatPanel · Laravel · Reverb/WebSocket

![Séquence Messagerie](./Sketchify_Sequence_Messagerie.png)

---

## Rapport PFE

| Scénario | Fichier PNG |
|----------|-------------|
| Pipeline IA | `Sketchify_Sequence_IA.png` |
| Paiement Stripe | `Sketchify_Sequence_Achat.png` |
| Modération | `Sketchify_Sequence_Moderation.png` |
| Chat | `Sketchify_Sequence_Messagerie.png` |
