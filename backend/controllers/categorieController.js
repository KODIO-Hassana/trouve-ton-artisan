const db = require('../config/db');

// 1. Récupérer toutes les catégories (route publique existante)
exports.getAllCategories = (req, res) => {
    const sql = 'SELECT id_categorie AS id, nom_categorie AS nom FROM categorie ORDER BY nom_categorie ASC';

    db.query(sql, (err, results) => {
        if (err) {
            console.error("❌ Erreur lors de la récupération des catégories :", err);
            return res.status(500).json({ message: "Erreur serveur" });
        }
        res.json(results);
    });
};

// 2. Récupérer toutes les spécialités avec leur catégorie associée (pour le formulaire Admin React)
exports.getAllSpecialites = async (req, res) => {
    const sql = `
        SELECT 
            s.id_specialite AS id,
            s.nom_specialite AS nom,
            s.id_categorie AS id_categorie,
            c.nom_categorie AS categorie
        FROM specialite s
        JOIN categorie c ON s.id_categorie = c.id_categorie
        ORDER BY c.nom_categorie ASC, s.nom_specialite ASC
    `;

    try {
        const [results] = await db.promise().query(sql);
        return res.status(200).json(results);
    } catch (error) {
        console.error("❌ Erreur lors de la récupération des spécialités :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la récupération des spécialités." });
    }
};