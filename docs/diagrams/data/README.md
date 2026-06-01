# Diagrammes de données — Sketchify

| Niveau | Fichier | PNG global | PNG modules |
|--------|---------|------------|-------------|
| **MCD** (conceptuel) | [MCD.md](./MCD.md) | `Sketchify_MCD.png` | `Sketchify_MCD_01..04_*.png` |
| **MLD** (logique) | [MLD.md](./MLD.md) | `Sketchify_MLD.png` | `Sketchify_MLD_01..04_*.png` |
| **MPD** (physique) | [MPD.md](./MPD.md) | `Sketchify_MPD.png` | `Sketchify_MPD_01..04_*.png` |
| Classes UML | [CLASSES.md](./CLASSES.md) | — | Mermaid dans MD |

## Sources éditables

| Niveau | Dossier | Format |
|--------|---------|--------|
| MCD | [sources/mcd/](./sources/mcd/) | PlantUML `.puml` |
| MPD | [sources/mpd/](./sources/mpd/) | Mermaid `.mmd` |
| MLD | blocs dans [MLD.md](./MLD.md) | Mermaid |

```bash
python ../generate_diagrams.py
```
