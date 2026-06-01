# Diagrammes — Sketchify

Ce dossier ne contient que des fichiers **`.md`** (documentation) et **`.png`** (figures UML).

## Régénérer les PNG (accents UTF-8)

```bash
python docs/diagrams/generate_diagrams.py
```

- **MCD** = PlantUML, entités françaises (Figure 24)
- **MLD** = Mermaid, tables SQL + FK (Figure 25, 4 vues)
- **MPD** = Mermaid, types MySQL + `ON DELETE` (Figure 26)
- Cas d'utilisation = PlantUML dans `use-cases/sources/`

## Ouvrir sur GitHub

| Type | Fichier Markdown | Contenu |
|------|------------------|---------|
| Cas d'utilisation | [use-cases/USE_CASES.md](./use-cases/USE_CASES.md) | 7 diagrammes + PNG |
| Séquences | [sequences/SEQUENCES.md](./sequences/SEQUENCES.md) | 4 diagrammes + PNG |
| Activités | [activities/ACTIVITIES.md](./activities/ACTIVITIES.md) | 4 diagrammes + PNG |
| Planning | [planning/GANTT.md](./planning/GANTT.md) | Gantt Sprints 0–7 + PNG |
| MCD | [data/MCD.md](./data/MCD.md) | MERISE + Mermaid |
| MLD | [data/MLD.md](./data/MLD.md) | Tables SQL + Mermaid |
| MPD | [data/MPD.md](./data/MPD.md) | SGBD, index, FK + Mermaid + PNG |
| Classes | [data/CLASSES.md](./data/CLASSES.md) | Eloquent + Mermaid |

## Structure

| Dossier | Markdown | PNG |
|---------|----------|-----|
| [use-cases/](./use-cases/) | README.md, **USE_CASES.md** | 7 diagrammes |
| [sequences/](./sequences/) | README.md, **SEQUENCES.md** | 4 diagrammes |
| [activities/](./activities/) | README.md, **ACTIVITIES.md** | 4 diagrammes |
| [planning/](./planning/) | README.md, **GANTT.md** | Gantt Scrum |
| [data/](./data/) | README.md, MCD.md, MLD.md, **MPD.md**, CLASSES.md | MPD |

## Rapport PFE — figures recommandées

| Chapitre | Fichiers |
|----------|----------|
| Cas d'utilisation | [USE_CASES.md](./use-cases/USE_CASES.md) |
| Séquences | [SEQUENCES.md](./sequences/SEQUENCES.md) |
| Activités | [ACTIVITIES.md](./activities/ACTIVITIES.md) |
| Planning Gantt | [GANTT.md](./planning/GANTT.md) |
| MCD / MLD / MPD / Classes | [MCD.md](./data/MCD.md), [MLD.md](./data/MLD.md), [MPD.md](./data/MPD.md), [CLASSES.md](./data/CLASSES.md) |
