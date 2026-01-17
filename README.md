# 🎨 SketchBoard - Platforme de Numérisation & Marketplace pour Artistes

> **Version :** 1.0 (MVP)
> **Stack :** React.js | Laravel | Python (IA) | AWS S3 | Stripe

SketchBoard est une plateforme hybride permettant aux artistes de **numériser** leurs carnets de croquis via IA, de les **organiser** dans un studio virtuel et de les **vendre** à une communauté de passionnés.

## 🚀 Fonctionnalités Clés

- **Numérisation IA :** Détourage et redressement automatique de pages de carnets (Python/OpenCV).
- **Marketplace Sociale :** Vente de croquis (Stripe) et interactions communautaires (Likes, Comments, Follows).
- **Studio Artiste :** Interface de gestion drag & drop et messagerie privée.
- **Sécurité :** Protection des œuvres (Watermarking, URLs signées).

## 📂 Architecture du Projet

Ce dépôt fonctionne comme un Monorepo :

- `/frontend` : Application Client (React.js + Tailwind CSS).
- `/backend` : API REST (Laravel 10 + MySQL).
- `/ai-service` : Micro-service de traitement d'image (Flask/Python).
- `/docs` : Documentation technique et Diagrammes UML.

## 🛠️ Installation (Développement)

### Pré-requis

- Node.js & NPM
- PHP 8.2+ & Composer
- Python 3.9+
- MySQL

### 1. Backend (Laravel)

````bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
````

2. Frontend (React)
````bash

cd frontend
npm install
npm start
````

3. AI Service (Python)
````bash
cd ai-service
pip install -r requirements.txt
python app.py
````

--- 

👥 Auteurs
Zahira KTAIB - Lead Developer

Aya El Assri - Lead Developer

Projet réalisé dans le cadre de la formation Développement Web Full Stack - Cité des Métiers et des Compétences (2025-2026).

---

### 4. Connecter à GitHub (Le Push Final)

1.  Allez sur [GitHub.com](https://github.com) et créez un **Nouveau Repository** nommé `SketchBoard`. (Ne cochez *pas* "Add a README file").
2.  Copiez l'URL du dépôt (ex: `https://github.com/zahira/SketchBoard.git`).
3.  Revenez dans votre terminal et lancez :

```bash
# Ajouter tous les fichiers créés
git add .

# Faire le premier commit
git commit -m "Initial commit: Project structure and documentation"

# Lier votre dossier local au serveur GitHub (remplacez l'URL par la vôtre)
git remote add origin https://github.com/VOTRE_PSEUDO/SketchBoard.git

# Envoyer le code
git push -u origin master
# (ou 'main' selon votre configuration git)
````