# Diagrammes de données — Sketchify

## Markdown (documentation + aperçu GitHub)

| Fichier | Contenu |
|---------|---------|
| [MCD.md](./MCD.md) | Modèle Conceptuel MERISE · Mermaid · PNG |
| [MLD.md](./MLD.md) | Modèle Logique (tables SQL) · Mermaid · PNG |
| [MPD.md](./MPD.md) | Modèle Physique (SGBD, index, FK) · Mermaid · PNG |
| [CLASSES.md](./CLASSES.md) | Diagramme de classes UML · Mermaid · PNG |

Les blocs Mermaid s'affichent sur GitHub ; les PNG en fin de fichier garantissent un rendu identique au rapport Word.

## PNG (figures pour Word)

| Fichier | Contenu |
|---------|---------|
| `Sketchify_MCD.png` | MCD global |
| `Sketchify_MLD.png` | MLD global |
| `Sketchify_MPD.png` | MPD global |
| `Sketchify_Classes.png` | Classes global |

## Régénérer le PNG MPD

```bash
python scripts/generate_mpd_png.py
```
