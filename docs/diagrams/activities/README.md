# Diagrammes d'activité — Sketchify

Workflows UML (diagrammes d'activité) avec swimlanes, alignés sur le projet réel.

## Fichiers

| # | Diagramme | Source | PNG |
|---|-----------|--------|-----|
| 1 | De la photo à la vente (Studio) | `01_workflow_artiste_studio.puml` | `Sketchify_Activite_Artiste.png` |
| 2 | Parcours acheteur (Marketplace) | `02_parcours_acheteur_marketplace.puml` | `Sketchify_Activite_Acheteur.png` |
| 3 | Boucle d'engagement social | `03_boucle_engagement_social.puml` | `Sketchify_Activite_Social.png` |
| 4 | Admin & modération | `04_workflow_admin_moderation.puml` | `Sketchify_Activite_Admin.png` |

## Régénérer

```bat
cd docs\diagrams\activities
java -jar plantuml.jar -tpng -charset UTF-8 *.puml
```

## Swimlanes

| Diagramme | Couloirs |
|-----------|----------|
| Artiste Studio | Artiste · Système & IA |
| Acheteur | Visiteur/Acheteur · Système · Stripe |
| Social | Système · Utilisateur (Abonné) |
| Admin | Administrateur · Système |

## Adaptations Sketchify (vs maquettes génériques)

- **IA** : validation Gemini + tags (pas détourage/dewarping S3)
- **Vente** : licences personal/commercial MAD, plans Basic/Pro
- **Achat** : token download 72h, pas lien UUID secret
- **Social** : Reverb ou polling MVP, CommentReport pour modération
