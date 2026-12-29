// Importation du pilote MySQL2 et chargement des variables d'environnement (.env)
const mysql = require('mysql2');
require('dotenv').config();

// Création d'un pool de connexions MySQL (plus robuste qu'une connexion unique :
// gère automatiquement les reconnexions et plusieurs requêtes simultanées)
const db = mysql.createPool({
    host: process.env.DB_HOST,         // Adresse du serveur MySQL (ex: localhost)
    user: process.env.DB_USER,         // Nom d'utilisateur MySQL (ex: root)
    password: process.env.DB_PASSWORD, // Mot de passe de la base de données
    database: process.env.DB_NAME,     // Nom de la base ciblée (trouve_ton_artisan)
    waitForConnections: true,          // Met les requêtes en file d'attente si toutes les connexions sont occupées
    connectionLimit: 10,               // Nombre maximum de connexions actives en parallèle
    queueLimit: 0                      // Taille illimitée pour la file d'attente
});

// Test initial de connexion au démarrage du serveur pour vérifier l'accès à MySQL
db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Erreur de connexion à MySQL :', err.message);
    } else {
        console.log('✅ Connecté avec succès à la base de données MySQL (Pool) !');
        // Libère immédiatement la connexion de test pour la rendre disponible au pool
        connection.release();
    }
});

// Exportation du pool pour l'utiliser dans les contrôleurs
module.exports = db;