# Diagrammes de séquence — Sketchify

Diagrammes UML de séquence alignés sur l'implémentation réelle du projet.

## Fichiers

| # | Diagramme | Source | PNG |
|---|-----------|--------|-----|
| 1 | Achat & téléchargement sécurisé | `01_achat_telechargement.puml` | `Sketchify_Sequence_Achat.png` |
| 2 | Numérisation IA (async) | `02_numerisation_ia.puml` | `Sketchify_Sequence_IA.png` |
| 3 | Signalement & modération | `03_moderation.puml` | `Sketchify_Sequence_Moderation.png` |
| 4 | Messagerie temps réel | `04_messagerie.puml` | `Sketchify_Sequence_Messagerie.png` |

## Régénérer

```bat
cd docs\diagrams\sequences
java -jar plantuml.jar -tpng -charset UTF-8 *.puml
```

## Correspondance rapport PFE

| Figure rapport | Fichier PNG |
|----------------|-------------|
| Figure 5.3 — Upload IA | `Sketchify_Sequence_IA.png` |
| Figure 5.4 — Achat Stripe | `Sketchify_Sequence_Achat.png` |
| Modération admin | `Sketchify_Sequence_Moderation.png` |
| Chat / social | `Sketchify_Sequence_Messagerie.png` |

## Points clés (vs maquettes génériques)

- **Achat** : token download 72h, `FulfillPurchase`, PDF + certificat via `GenerateDownloadJob`
- **IA** : Gemini `/analyze` + `/tags`, pas OpenCV/détourage
- **Modération** : `CommentReport` + `review_status` sur sketchbooks
- **Chat** : `MessageSent` + Reverb ; polling en fallback MVP
