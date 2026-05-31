# Diagrammes de données — Sketchify

## Markdown (documentation + aperçu GitHub)

| Fichier | Contenu |
|---------|---------|
| [MCD.md](./MCD.md) | Modèle Conceptuel MERISE · Mermaid |
| [MLD.md](./MLD.md) | Modèle Logique (tables SQL) · Mermaid |
| [MPD.md](./MPD.md) | Modèle Physique (SGBD, index, FK) · Mermaid · PNG |
| [CLASSES.md](./CLASSES.md) | Diagramme de classes UML · Mermaid |

Les blocs Mermaid s'affichent directement sur GitHub (MCD, MLD, Classes) ; MPD conserve un PNG export en fin de fichier.

## PNG (figures pour Word)

| Fichier | Contenu |
|---------|---------|
| `Sketchify_MPD.png` | MPD global |

## Régénérer le PNG MPD

```bash
python scripts/generate_mpd_png.py
```
