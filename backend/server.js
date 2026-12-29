// Charge les variables d'environnement depuis le fichier .env (port, accès BDD, JWT_SECRET, etc.)
require('dotenv').config();

// Importation des modules nécessaires au serveur
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// Importation des fichiers de routes de l'API
const artisanRoutes = require('./routes/artisanRoutes');
const contactRoutes = require('./routes/contactRoutes');
const categorieRoutes = require('./routes/categorieRoutes');
const authRoutes = require('./routes/authRoutes');

// Initialisation de l'application Express
const app = express();

// Sécurisation automatique des en-têtes HTTP (protection contre certaines attaques web courantes)
app.use(helmet());

// Configuration CORS : liste blanche des origines autorisées à interroger l'API
const corsOptions = {
    origin: [
        'http://localhost:3000',                     // Environnement de développement local (React)
        'https://trouve-ton-artisan-phi.vercel.app'  // Environnement de production (Vercel)
    ],
    optionsSuccessStatus: 200 // Compatibilité avec certains navigateurs anciens
};

// Application du middleware CORS avec les règles définies ci-dessus
app.use(cors(corsOptions));

// Permet au serveur de lire et interpréter les données envoyées au format JSON (req.body)
app.use(express.json());

// Déclaration des points d'entrée (endpoints) de l'API REST
app.use('/api/artisans', artisanRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/categories', categorieRoutes);
app.use('/api/auth', authRoutes);

// Définition du port d'écoute (variable d'environnement en production ou 5000 par défaut en local)
const PORT = process.env.PORT || 5000;

// Lancement du serveur Express
app.listen(PORT, () => {
    console.log(`✅ Serveur démarré avec succès sur le port ${PORT}`);
});