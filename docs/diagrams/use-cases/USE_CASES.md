# Diagrammes de cas d'utilisation — Sketchify

Modélisation UML des interactions entre acteurs et le système Sketchify.

> **Acteurs :** Visiteur · Utilisateur inscrit · Artiste · Acheteur · Administrateur  
> **Source :** modules frontend + routes API Laravel

---

## Sommaire

| # | Diagramme | Figure |
|---|-----------|--------|
| 1 | Vue d'ensemble | [§1](#1-vue-densemble) |
| 2 | Visiteur & inscription | [§2](#2-visiteur--inscription) |
| 3 | Artiste — numérisation & carnets | [§3](#3-artiste--numérisation--carnets) |
| 4 | Artiste — vente & commercial | [§4](#4-artiste--vente--commercial) |
| 5 | Acheteur — découverte & achat | [§5](#5-acheteur--découverte--achat) |
| 6 | Social & communauté | [§6](#6-social--communauté) |
| 7 | Administration & modération | [§7](#7-administration--modération) |

---

## 1. Vue d'ensemble

Cartographie globale des cas d'utilisation par acteur (studio, marketplace, social, admin, live).

![Vue d'ensemble des cas d'utilisation](./Sketchify_Vue_Ensemble.png)

---

## 2. Visiteur & inscription

Parcours visiteur : découverte du catalogue, inscription, vérification email, connexion et onboarding artiste.

![Cas d'utilisation Visiteur & Inscription](./Sketchify_Visiteur_Inscription.png)

---

## 3. Artiste — numérisation & carnets

Wizard de création de carnet, upload de pages, réorganisation, couverture, validation IA et soumission à la modération.

![Cas d'utilisation Artiste — Numérisation](./Sketchify_Artiste_Numerisation.png)

---

## 4. Artiste — vente & commercial

Listing marketplace, tarification (licence personnelle / commerciale en USD), plans Basic/Pro, payouts et dashboard studio.

![Cas d'utilisation Artiste — Vente](./Sketchify_Artiste_Vente.png)

---

## 5. Acheteur — découverte & achat

Exploration marketplace, flipbook, achat Stripe Checkout, téléchargement PDF + certificat via token sécurisé (72 h).

![Cas d'utilisation Acheteur — Achat](./Sketchify_Acheteur_Achat.png)

---

## 6. Social & communauté

Follow, likes, commentaires, bibliothèque personnelle, listes, feed utilisateur et profils publics artistes.

![Cas d'utilisation Social & Communauté](./Sketchify_Social_Communaute.png)

---

## 7. Administration & modération

Dashboard admin, gestion utilisateurs, modération carnets/commentaires, rapports ventes, payouts, paramètres plateforme.

![Cas d'utilisation Administration](./Sketchify_Administration.png)

---

## Rapport PFE

| Figure suggérée | Fichier PNG |
|-----------------|-------------|
| 5.1 — Vue globale | `Sketchify_Vue_Ensemble.png` |
| Par acteur | `Sketchify_Visiteur_Inscription.png` … `Sketchify_Administration.png` |

**Source éditable :** [sources/](./sources/) (PlantUML UTF-8) — régénérer avec `python ../generate_diagrams.py`
