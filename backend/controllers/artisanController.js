// 1. Importation du pool de connexions à la base de données MySQL
const db = require('../config/db');

// 2. Récupérer TOUS les artisans (version allégée pour la page d'accueil et les listes)
exports.getAllArtisans = (req, res) => {
    // Requête avec jointures entre les tables artisan, specialite et categorie
    // On n'inclut pas l'email, le site web ni la description pour alléger la réponse JSON
    const sql = `
        SELECT 
            a.id_artisan AS id, 
            a.nom_artisan AS nom, 
            s.nom_specialite AS metier, 
            c.nom_categorie AS categorie, 
            a.ville_artisan AS ville, 
            a.note_artisan AS note,
            a.image AS image,
            a.is_top_artisan AS top
        FROM artisan a
        JOIN specialite s ON a.id_specialite = s.id_specialite
        JOIN categorie c ON s.id_categorie = c.id_categorie
    `;

    // Exécution de la requête SQL via le pool de connexions
    db.query(sql, (err, results) => {
        if (err) {
            console.error("❌ Erreur lors de la récupération des artisans :", err);
            return res.status(500).json({ message: "Erreur serveur lors de la récupération des artisans" });
        }
        // Renvoie la liste complète au format JSON (code HTTP 200 par défaut)
        res.json(results);
    });
};

// 3. Filtrer les artisans par catégorie côté SQL (Clause WHERE sécurisée)
exports.getArtisansByCategory = (req, res) => {
    // Récupération et nettoyage (suppression des espaces superflus) du paramètre d'URL
    const categorie = req.params.categorie ? req.params.categorie.trim() : '';

    // Vérification côté serveur : on refuse une catégorie vide
    if (!categorie) {
        return res.status(400).json({ message: "Le nom de la catégorie est invalide" });
    }

    // Requête préparée (le "?" protège contre les injections SQL)
    const sql = `
        SELECT 
            a.id_artisan AS id, 
            a.nom_artisan AS nom, 
            s.nom_specialite AS metier, 
            c.nom_categorie AS categorie, 
            a.ville_artisan AS ville, 
            a.note_artisan AS note,
            a.image AS image,
            a.is_top_artisan AS top
        FROM artisan a
        JOIN specialite s ON a.id_specialite = s.id_specialite
        JOIN categorie c ON s.id_categorie = c.id_categorie
        WHERE c.nom_categorie = ?
    `;

    // Passage sécurisé du paramètre [categorie] à la place du "?"
    db.query(sql, [categorie], (err, results) => {
        if (err) {
            console.error("❌ Erreur lors du filtrage par catégorie :", err);
            return res.status(500).json({ message: "Erreur serveur lors du filtrage" });
        }

        // Si aucun artisan n'existe dans cette catégorie, on renvoie une erreur 404 explicite
        if (results.length === 0) {
            return res.status(404).json({ message: "Aucun artisan trouvé dans cette catégorie" });
        }

        res.json(results);
    });
};

// 4. Récupérer la fiche détaillée d'UN SEUL artisan à partir de son ID
exports.getArtisanById = (req, res) => {
    // Conversion du paramètre d'URL (reçu sous forme de texte) en nombre
    const artisanId = Number(req.params.id);

    // Validation stricte côté serveur : on rejette tout ID qui n'est pas un entier positif (1, 2, 3...)
    // Évite d'interroger MySQL inutilement avec des valeurs malformées (ex: /api/artisans/abc)
    if (!Number.isInteger(artisanId) || artisanId <= 0) {
        return res.status(400).json({ message: "Identifiant d'artisan invalide" });
    }

    // Requête préparée récupérant l'ensemble des colonnes pour la page détail
    const sql = `
        SELECT 
            a.id_artisan AS id, 
            a.nom_artisan AS nom, 
            s.nom_specialite AS metier, 
            c.nom_categorie AS categorie, 
            a.ville_artisan AS ville, 
            a.note_artisan AS note,
            a.description_artisan AS description,
            a.email_artisan AS email,
            a.site_web_artisan AS site,
            a.image AS image,
            a.is_top_artisan AS top
        FROM artisan a
        JOIN specialite s ON a.id_specialite = s.id_specialite
        JOIN categorie c ON s.id_categorie = c.id_categorie
        WHERE a.id_artisan = ?
    `;

    // Exécution sécurisée avec [artisanId] pour prévenir toute injection SQL
    db.query(sql, [artisanId], (err, results) => {
        if (err) {
            console.error("❌ Erreur lors de la récupération de l'artisan :", err);
            return res.status(500).json({ message: "Erreur serveur" });
        }

        // Si l'ID est valide mais ne correspond à aucun artisan en base
        if (results.length === 0) {
            return res.status(404).json({ message: "Artisan non trouvé" });
        }

        // Renvoie l'unique objet artisan trouvé (premier élément du tableau results)
        res.json(results[0]);
    });
};