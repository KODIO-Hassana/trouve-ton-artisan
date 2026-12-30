// 1. Importation du pool de connexions à la base de données MySQL
const db = require('../config/db');

// Utilitaire interne : valide et nettoie les données reçues avant INSERT ou UPDATE (principe DRY)
const validerDonneesArtisan = (body) => {
    const nom = typeof body.nom === 'string' ? body.nom.trim() : '';
    const ville = typeof body.ville === 'string' ? body.ville.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const site = typeof body.site === 'string' ? body.site.trim() : '';
    const image = typeof body.image === 'string' ? body.image.trim() : '';
    const idSpecialite = Number(body.id_specialite);
    const note = (body.note === undefined || body.note === null || body.note === '') ? 0 : Number(body.note);
    const top = (body.top === true || body.top === 1 || body.top === '1' || body.top === 'true') ? 1 : 0;

    if (nom.length < 2 || nom.length > 100) {
        return { erreur: "Le nom de l'artisan doit contenir entre 2 et 100 caractères." };
    }

    if (!Number.isInteger(idSpecialite) || idSpecialite <= 0) {
        return { erreur: "L'identifiant de spécialité est invalide." };
    }

    if (ville.length < 2 || ville.length > 100) {
        return { erreur: "La ville doit contenir entre 2 et 100 caractères." };
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return { erreur: "L'adresse e-mail de l'artisan est invalide." };
    }

    if (Number.isNaN(note) || note < 0 || note > 5) {
        return { erreur: "La note doit être un nombre compris entre 0 et 5." };
    }

    // Sécurité : si un site web est renseigné, on impose http:// ou https:// (protection contre XSS via javascript:)
    if (site && !/^https?:\/\//i.test(site)) {
        return { erreur: "Le site web doit commencer par http:// ou https://." };
    }

    return {
        donnees: {
            nom,
            idSpecialite,
            ville,
            note,
            description,
            email,
            site: site || null,
            image: image || null,
            top
        }
    };
};

// 2. Récupérer TOUS les artisans (version allégée pour la page d'accueil et les listes)
exports.getAllArtisans = (req, res) => {
    const sql = `
        SELECT 
            a.id_artisan AS id, 
            a.nom_artisan AS nom, 
            a.id_specialite AS id_specialite,
            s.nom_specialite AS metier, 
            c.nom_categorie AS categorie, 
            a.ville_artisan AS ville, 
            a.note_artisan AS note,
            a.image AS image,
            a.is_top_artisan AS top
        FROM artisan a
        JOIN specialite s ON a.id_specialite = s.id_specialite
        JOIN categorie c ON s.id_categorie = c.id_categorie
        ORDER BY a.id_artisan DESC
    `;

    db.query(sql, (err, results) => {
        if (err) {
            console.error("❌ Erreur lors de la récupération des artisans :", err);
            return res.status(500).json({ message: "Erreur serveur lors de la récupération des artisans" });
        }
        res.json(results);
    });
};

// 3. Filtrer les artisans par catégorie côté SQL (Clause WHERE sécurisée)
exports.getArtisansByCategory = (req, res) => {
    const categorie = req.params.categorie ? req.params.categorie.trim() : '';

    if (!categorie) {
        return res.status(400).json({ message: "Le nom de la catégorie est invalide" });
    }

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

    db.query(sql, [categorie], (err, results) => {
        if (err) {
            console.error("❌ Erreur lors du filtrage par catégorie :", err);
            return res.status(500).json({ message: "Erreur serveur lors du filtrage" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Aucun artisan trouvé dans cette catégorie" });
        }

        res.json(results);
    });
};

// 4. Récupérer la fiche détaillée d'UN SEUL artisan à partir de son ID
exports.getArtisanById = (req, res) => {
    const artisanId = Number(req.params.id);

    if (!Number.isInteger(artisanId) || artisanId <= 0) {
        return res.status(400).json({ message: "Identifiant d'artisan invalide" });
    }

    const sql = `
        SELECT 
            a.id_artisan AS id, 
            a.nom_artisan AS nom, 
            a.id_specialite AS id_specialite,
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

    db.query(sql, [artisanId], (err, results) => {
        if (err) {
            console.error("❌ Erreur lors de la récupération de l'artisan :", err);
            return res.status(500).json({ message: "Erreur serveur" });
        }

        if (results.length === 0) {
            return res.status(404).json({ message: "Artisan non trouvé" });
        }

        res.json(results[0]);
    });
};

// 5. [ADMIN] Créer un nouvel artisan (POST /api/artisans)
exports.createArtisan = async (req, res) => {
    const { erreur, donnees } = validerDonneesArtisan(req.body);
    if (erreur) {
        return res.status(400).json({ message: erreur });
    }

    const sql = `
        INSERT INTO artisan (
            nom_artisan,
            id_specialite,
            ville_artisan,
            note_artisan,
            description_artisan,
            email_artisan,
            site_web_artisan,
            image,
            is_top_artisan
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    try {
        const [result] = await db.promise().query(sql, [
            donnees.nom,
            donnees.idSpecialite,
            donnees.ville,
            donnees.note,
            donnees.description,
            donnees.email,
            donnees.site,
            donnees.image,
            donnees.top
        ]);

        // 201 Created : la ressource a bien été enregistrée en base
        return res.status(201).json({
            message: "Artisan créé avec succès.",
            id: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ message: "La spécialité choisie n'existe pas." });
        }
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Un artisan avec cet e-mail existe déjà." });
        }
        console.error("❌ Erreur lors de la création de l'artisan :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la création de l'artisan." });
    }
};

// 6. [ADMIN] Modifier un artisan existant (PUT /api/artisans/:id)
exports.updateArtisan = async (req, res) => {
    const artisanId = Number(req.params.id);
    if (!Number.isInteger(artisanId) || artisanId <= 0) {
        return res.status(400).json({ message: "Identifiant d'artisan invalide." });
    }

    const { erreur, donnees } = validerDonneesArtisan(req.body);
    if (erreur) {
        return res.status(400).json({ message: erreur });
    }

    const sql = `
        UPDATE artisan
        SET
            nom_artisan = ?,
            id_specialite = ?,
            ville_artisan = ?,
            note_artisan = ?,
            description_artisan = ?,
            email_artisan = ?,
            site_web_artisan = ?,
            image = ?,
            is_top_artisan = ?
        WHERE id_artisan = ?
    `;

    try {
        const [result] = await db.promise().query(sql, [
            donnees.nom,
            donnees.idSpecialite,
            donnees.ville,
            donnees.note,
            donnees.description,
            donnees.email,
            donnees.site,
            donnees.image,
            donnees.top,
            artisanId
        ]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Artisan non trouvé." });
        }

        return res.status(200).json({
            message: "Artisan mis à jour avec succès.",
            id: artisanId
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ message: "La spécialité choisie n'existe pas." });
        }
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "Un autre artisan utilise déjà cet e-mail." });
        }
        console.error("❌ Erreur lors de la modification de l'artisan :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la modification de l'artisan." });
    }
};

// 7. [ADMIN] Supprimer un artisan (DELETE /api/artisans/:id)
exports.deleteArtisan = async (req, res) => {
    const artisanId = Number(req.params.id);
    if (!Number.isInteger(artisanId) || artisanId <= 0) {
        return res.status(400).json({ message: "Identifiant d'artisan invalide." });
    }

    try {
        const [result] = await db.promise().query(
            'DELETE FROM artisan WHERE id_artisan = ?',
            [artisanId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Artisan non trouvé." });
        }

        return res.status(200).json({
            message: "Artisan supprimé avec succès.",
            id: artisanId
        });
    } catch (error) {
        console.error("❌ Erreur lors de la suppression de l'artisan :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la suppression de l'artisan." });
    }
};