# Rapport PFE — Sketchify

| Fichier | Description |
|---------|-------------|
| [rapport_pff_web_full_stack_v2.docx](./rapport_pff_web_full_stack_v2.docx) | **Rapport principal** (version de travail et de soumission) |
| `ofppt_logo.png` / `cmc_logo.png` / `sketchify_logo.png` | Logos (page de garde et figures) |

## Régénérer le squelette (attention : écrase v2 si Word est fermé)

```bash
python scripts/generate_rapport_pfe.py
```

Sortie : `rapport_pff_web_full_stack_v2.docx`  
Si le fichier est ouvert dans Word : `rapport_pff_web_full_stack_v2_regen.docx`

## Après ouverture dans Word

1. **Table des matières** : clic droit sur le champ → Mettre à jour le champ
2. **Liste des figures** : idem (champ sous « Liste des figures »)
3. **Captures** : remplacer les zones grises `[FIGURE N — …]` par vos screenshots

Diagrammes UML/MERISE : [../diagrams/](../diagrams/)
