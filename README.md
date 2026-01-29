# 🎨 Sketchify - Platforme de Numérisation & Marketplace pour Artistes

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
