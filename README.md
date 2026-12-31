# 🛠️ Trouve Ton Artisan

**🌐 [Accéder au site en ligne](https://trouve-ton-artisan-phi.vercel.app)**

> ⚠️ **Note importante pour l'évaluation (Latence au 1er chargement)**  
> L'API de ce projet est hébergée sur la version gratuite de Render. Si le service n'a pas été sollicité depuis plus de 15 minutes, il se met en veille. Lors de votre première visite, **un délai de 30 à 60 secondes peut être nécessaire** pour le « réveil » du serveur et l'affichage des artisans. Les navigations suivantes sont instantanées.

## 📝 Description du projet

**Trouve Ton Artisan** est une application web full-stack développée dans le cadre de la préparation au **Titre Professionnel Développeur Web et Web Mobile (TP DWWM)** avec le Centre Européen de Formation (CEF).

La plateforme permet aux visiteurs de rechercher, découvrir et contacter des artisans qualifiés (Bâtiment, Services, Fabrication, Alimentation) de la région Auvergne-Rhône-Alpes, et offre aux administrateurs un **espace de gestion sécurisé (CRUD)** pour piloter l'annuaire et traiter les messages reçus.

## ✨ Fonctionnalités principales

### Espace public
* **Page d'accueil :** présentation du service et mise en avant des « Artisans du mois » (Top Artisans).
* **Recherche & filtrage :** recherche dynamique par nom/métier/ville et filtrage SQL par catégorie.
* **Fiche détaillée d'un artisan :** présentation complète, spécialité, note, coordonnées et accès direct au formulaire de contact pré-lié à l'artisan (`id_artisan`).
* **Formulaire de contact :** validation côté client et serveur, enregistrement en base MySQL et notification SMTP optionnelle via Nodemailer.
* **SEO & Accessibilité :** titres et métadonnées dynamiques (`react-helmet-async`), interface responsive (Bootstrap 5 / Sass).

### Espace Administrateur sécurisé (`/login` et `/admin`)
* **Authentification JWT :** connexion sécurisée avec affichage/masquage du mot de passe et choix de persistance de session (« Se souvenir de moi » : `localStorage` vs `sessionStorage`).
* **Gestion des Artisans (CRUD) :** création, modification pré-remplie (liste des spécialités regroupées par catégorie), suppression avec confirmation et filtre rapide.
* **Boîte de réception des Messages :** consultation des demandes (contact général ou lié à un artisan), compteur temps réel des non lus, bascule **Lu / Non lu** et suppression.

## 💻 Stack technique & Sécurité

* **Frontend :** React 19, React Router DOM v7, Bootstrap 5, Sass, React Helmet Async
* **Backend :** Node.js, Express.js, `mysql2` (pool de connexions & requêtes préparées), Nodemailer
* **Sécurité :** `helmet` (en-têtes HTTP), `cors`, hachage des mots de passe avec `bcryptjs`, authentification par jetons `jsonwebtoken` (JWT), middlewares de contrôle d'accès (`verifierToken`, `verifierAdmin`), validation stricte des entrées côté serveur
* **Base de données :** MySQL (`artisan`, `specialite`, `categorie`, `message`, `utilisateur`)
* **Qualité & Versioning :** workflow Git multi-branches (`main` / `dev`) et **Conventional Commits**

## 🔌 Aperçu des routes de l'API REST

| Méthode | Endpoint | Accès | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/artisans` | Public | Liste de tous les artisans |
| `GET` | `/api/artisans/categorie/:categorie` | Public | Filtrage des artisans par catégorie |
| `GET` | `/api/artisans/:id` | Public | Fiche détaillée d'un artisan |
| `POST` | `/api/artisans` | Admin (JWT) | Créer un nouvel artisan |
| `PUT` | `/api/artisans/:id` | Admin (JWT) | Modifier un artisan existant |
| `DELETE` | `/api/artisans/:id` | Admin (JWT) | Supprimer un artisan |
| `GET` | `/api/categories` | Public | Liste des catégories |
| `GET` | `/api/categories/specialites` | Public | Liste des spécialités avec leur catégorie |
| `POST` | `/api/contact` | Public | Enregistrer un message de contact |
| `GET` | `/api/contact` | Admin (JWT) | Lister tous les messages reçus |
| `PATCH` | `/api/contact/:id/lu` | Admin (JWT) | Basculer le statut lu / non lu |
| `DELETE` | `/api/contact/:id` | Admin (JWT) | Supprimer un message |
| `POST` | `/api/auth/login` | Public | Authentification et émission du jeton JWT |
| `GET` | `/api/auth/me` | Protégé (JWT) | Vérification de la session courante |

## 📁 Structure du dépôt

* `frontend/` : application SPA React (composants publics, contexte d'authentification, tableau de bord admin)
* `backend/` : API REST Express (contrôleurs, routes, middlewares d'authentification, configuration MySQL, `.env.example`)
* `creation.sql` : script SQL de création de la base et des tables
* `alimentation.sql` : script SQL d'insertion du jeu d'essai

---

## ⚙️ Installation et lancement en local

### 1. Base de données (MySQL)
1. Démarrez votre serveur MySQL (XAMPP, WAMP, MAMP ou MySQL natif).
2. Ouvrez phpMyAdmin (ou un client SQL) et exécutez **`creation.sql`** pour créer la base `trouve_ton_artisan` et ses tables.
3. Exécutez **`alimentation.sql`** pour insérer les catégories, spécialités et artisans de démonstration.

### 2. API REST (`backend`)
```bash
cd backend
npm install
```
1. Dupliquez **`backend/.env.example`** en **`backend/.env`** (fichier ignoré par Git) et renseignez vos variables locales (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, etc.).
2. Lancez le serveur en développement :
```bash
npm run dev
```
L'API est alors accessible sur **`http://localhost:5000`**.

### 3. Application React (`frontend`)
```bash
cd frontend
npm install
npm start
```
L'application s'ouvre automatiquement sur **`http://localhost:3000`**.

Pour générer un build de production optimisé :
```bash
npm run build
```