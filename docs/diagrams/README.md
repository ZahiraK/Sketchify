# Diagrammes — Sketchify

Documentation UML/MERISE complète : cas d'utilisation, MCD, MLD, MPD.

## Régénérer toutes les figures

```bash
# Prérequis : Java 17+, Node.js (npx), plantuml.jar dans docs/diagrams/
python docs/diagrams/generate_diagrams.py
```

## Trois niveaux MERISE (ne pas confondre)

| Niveau | Fichier | Contenu diagramme | Langue / notation |
|--------|---------|-------------------|-------------------|
| **MCD** | [data/MCD.md](./data/MCD.md) | Entités métier, associations, cardinalités | Français · sans SQL |
| **MLD** | [data/MLD.md](./data/MLD.md) | Tables, PK, FK, UK | Anglais (noms tables) |
| **MPD** | [data/MPD.md](./data/MPD.md) | Types MySQL, `ON DELETE`, index | Physique SGBD |

## Cas d'utilisation

| Fichier | Contenu |
|---------|---------|
| [use-cases/USE_CASES.md](./use-cases/USE_CASES.md) | **Documentation complète** + 7 PNG |
| [use-cases/sources/](./use-cases/sources/) | Sources PlantUML (UTF-8) |

**Monnaie : USD** (pas MAD) — aligné Stripe et `config/sketchify.php`.

## Figures rapport PFE

| Figure | Fichiers |
|--------|----------|
| 11–14 | `use-cases/Sketchify_*.png` |
| 24 — MCD | `data/Sketchify_MCD.png` + `Sketchify_MCD_01..04_*.png` |
| 25 — MLD | `data/Sketchify_MLD_01..04_*.png` + `Sketchify_MLD.png` |
| 26 — MPD | `data/Sketchify_MPD_01..04_*.png` + `Sketchify_MPD.png` |

## Autres diagrammes

| Type | Markdown |
|------|----------|
| Séquences | [sequences/SEQUENCES.md](./sequences/SEQUENCES.md) |
| Activités | [activities/ACTIVITIES.md](./activities/ACTIVITIES.md) |
| Gantt | [planning/GANTT.md](./planning/GANTT.md) |
| Classes UML | [data/CLASSES.md](./data/CLASSES.md) |
