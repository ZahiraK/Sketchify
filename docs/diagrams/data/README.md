# Diagrammes de données — Sketchify

Trois niveaux MERISE **distincts** — ne pas confondre :

| Niveau | Fichier | Style diagramme | PNG |
|--------|---------|-------------------|-----|
| **MCD** (conceptuel) | [MCD.md](./MCD.md) | Entités **françaises**, associations métier, cardinalités — **sans SQL** | `Sketchify_MCD.png` |
| **MLD** (logique) | [MLD.md](./MLD.md) | Tables **`users`**, **`sketchbooks`…**, PK/FK logiques | `Sketchify_MLD_01..04_*.png` + global |
| **MPD** (physique) | [MPD.md](./MPD.md) | Types MySQL, `NOT NULL`, **`ON DELETE CASCADE`**, index | `Sketchify_MPD.png` |
| Classes UML | [CLASSES.md](./CLASSES.md) | Eloquent · Mermaid | — |

## Régénérer les PNG

```bash
python docs/diagrams/generate_diagrams.py
```

## Figures rapport PFE

| Figure | Fichier |
|--------|---------|
| 24 — MCD MERISE | `Sketchify_MCD.png` |
| 25 — MLD (4 vues) | `Sketchify_MLD_01_Noyau.png` … `04_Communication.png` |
| 26 — MPD | `Sketchify_MPD.png` |

## Sources éditables

| Niveau | Dossier |
|--------|---------|
| MCD | [sources/mcd/](./sources/mcd/) (PlantUML) |
| MLD | blocs Mermaid dans [MLD.md](./MLD.md) |
| MPD | [sources/mpd/](./sources/mpd/) (Mermaid) |
