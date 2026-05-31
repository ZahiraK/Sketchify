# Diagrammes de cas d'utilisation — Sketchify

Diagrammes UML alignés sur les fonctionnalités réelles du projet Sketchify.

## Fichiers

| # | Diagramme | Source (.puml) | Image (.png) |
|---|-----------|----------------|--------------|
| 1 | Vue d'ensemble | `01_vue_ensemble.puml` | `Sketchify_Vue_Ensemble.png` |
| 2 | Visiteur & Inscription | `02_visiteur_inscription.puml` | `Sketchify_Visiteur_Inscription.png` |
| 3 | Artiste — Numérisation & Carnets | `03_artiste_numerisation.puml` | `Sketchify_Artiste_Numerisation.png` |
| 4 | Artiste — Vente & Commercial | `04_artiste_vente.puml` | `Sketchify_Artiste_Vente.png` |
| 5 | Acheteur — Découverte & Achat | `05_acheteur_achat.puml` | `Sketchify_Acheteur_Achat.png` |
| 6 | Social & Communauté | `06_social_communaute.puml` | `Sketchify_Social_Communaute.png` |
| 7 | Administration & Modération | `07_administration.puml` | `Sketchify_Administration.png` |

## Régénérer les PNG

```bat
cd docs\diagrams\use-cases
java -jar plantuml.jar -tpng -charset UTF-8 *.puml
```

Prérequis : Java 17+ et `plantuml.jar` (déjà présent dans ce dossier).

## Insertion dans le rapport PFE

Insérer les PNG aux emplacements :
- Figure 5.1 → `Sketchify_Vue_Ensemble.png`
- Figures détaillées par acteur → fichiers 02 à 07

## Acteurs modélisés

- **Visiteur** — navigation publique, mur d'engagement
- **Utilisateur inscrit** — social, bibliothèque, onboarding
- **Artiste** — studio, IA Gemini, marketplace, live
- **Acheteur** — achat Stripe, flipbook, avis vérifiés
- **Administrateur** — modération, payouts, paramètres plateforme
