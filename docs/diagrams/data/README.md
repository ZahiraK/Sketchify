# Diagrammes de données — Sketchify (PlantUML / UML)

Fichiers **`.puml`** modulaires (source UML éditable) + export **SVG** vectoriel (net à tout zoom).

## Pourquoi c'est mieux que les PNG monolithiques

- **4 vues par type** (Noyau · Marketplace · Social · Communication) au lieu d'un seul schéma surchargé
- **SVG** = vectoriel, propre dans Word/PDF
- **`.puml`** = éditable dans VS Code avec l'extension [PlantUML](https://marketplace.visualstudio.com/items?itemName=jebbs.plantuml)

## Structure

```
data/
├── sketchify-data.uml      ← index / point d'entrée
├── _style.puml             ← styles partagés
├── render.bat              ← export SVG + PNG
├── mcd/
│   ├── 01_mcd_core.puml
│   ├── 02_mcd_marketplace.puml
│   ├── 03_mcd_social.puml
│   └── 04_mcd_communication.puml
├── mld/
│   ├── 01_mld_core.puml
│   ├── 02_mld_marketplace.puml
│   ├── 03_mld_social.puml
│   └── 04_mld_communication.puml
└── classes/
    ├── 01_classes_core.puml
    ├── 02_classes_marketplace.puml
    ├── 03_classes_social.puml
    └── 04_classes_communication.puml
```

## Prévisualiser (VS Code / Cursor)

1. Installer l'extension **PlantUML**
2. Ouvrir un fichier `.puml` (ex. `mcd/01_mcd_core.puml`)
3. `Alt+D` — aperçu live
4. Clic droit → **Export Current Diagram** → SVG ou PNG

## Exporter tout en SVG

```bat
cd docs\diagrams\data
render.bat
```

Les `.svg` sont créés à côté de chaque `.puml` dans `mcd/`, `mld/`, `classes/`.

## Rapport PFE — quels fichiers insérer

| Section | Fichiers SVG recommandés |
|---------|--------------------------|
| MCD | `mcd/01` à `04` (4 figures) ou `01_mcd_core` + `02_mcd_marketplace` |
| MLD | `mld/01` à `04` |
| Classes | `classes/01` à `04` |

## Anciens fichiers (obsolètes)

Les fichiers monolithiques à la racine `data/` sont remplacés par les dossiers modulaires :

- ~~`01_mcd_merise.puml`~~ → `mcd/*.puml`
- ~~`02_mld_merise.puml`~~ → `mld/*.puml`
- ~~`03_diagramme_classes.puml`~~ → `classes/*.puml`
