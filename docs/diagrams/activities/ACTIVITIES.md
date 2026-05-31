# Diagrammes d'activité — Sketchify

Workflows métier modélisés en UML activité avec couloirs (swimlanes) par rôle.

> **Couloirs typiques :** Artiste · Acheteur/Visiteur · Administrateur · Système & IA · Stripe

---

## Sommaire

| # | Workflow | Couloirs | Figure |
|---|----------|----------|--------|
| 1 | De la photo à la vente (Studio) | Artiste · Système & IA | [§1](#1-de-la-photo-à-la-vente-studio) |
| 2 | Parcours acheteur (Marketplace) | Visiteur/Acheteur · Système · Stripe | [§2](#2-parcours-acheteur-marketplace) |
| 3 | Boucle d'engagement social | Système · Utilisateur | [§3](#3-boucle-dengagement-social) |
| 4 | Admin & modération | Administrateur · Système | [§4](#4-admin--modération) |

---

## 1. De la photo à la vente (Studio)

Création du carnet → upload pages → validation IA → modération → publication → listing marketplace → suivi des ventes.

![Activité Artiste Studio](./Sketchify_Activite_Artiste.png)

---

## 2. Parcours acheteur (Marketplace)

Découverte du catalogue → consultation flipbook → choix de licence → paiement Stripe → fulfillment → téléchargement.

![Activité Acheteur Marketplace](./Sketchify_Activite_Acheteur.png)

---

## 3. Boucle d'engagement social

Follow artiste → notification nouveautés → like/commentaire → signalement éventuel → modération.

![Activité Social](./Sketchify_Activite_Social.png)

---

## 4. Admin & modération

Revue file modération → approbation/rejet carnets → gestion signalements → rapports & payouts.

![Activité Admin](./Sketchify_Activite_Admin.png)

---

## Rapport PFE

| Workflow | Fichier PNG |
|----------|-------------|
| Studio artiste | `Sketchify_Activite_Artiste.png` |
| Marketplace | `Sketchify_Activite_Acheteur.png` |
| Social | `Sketchify_Activite_Social.png` |
| Administration | `Sketchify_Activite_Admin.png` |
