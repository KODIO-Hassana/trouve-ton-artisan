// Importation des modules de sécurité et du pool de connexions MySQL
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

// Contrôleur de connexion : vérifie les identifiants et renvoie un jeton JWT
exports.login = async (req, res) => {
    // 1. Récupération des champs envoyés dans le corps de la requête
    const email = typeof req.body.email === 'string' ? req.body.email.trim() : '';
    const motDePasse = typeof req.body.mot_de_passe === 'string' ? req.body.mot_de_passe : '';

    // 2. Validation côté serveur : les deux champs sont obligatoires
    if (!email || !motDePasse) {
        return res.status(400).json({
            message: "Veuillez renseigner votre adresse e-mail et votre mot de passe."
        });
    }

    // Vérification de sécurité : la clé secrète JWT doit bien être définie dans backend/.env
    if (!process.env.JWT_SECRET) {
        console.error("❌ JWT_SECRET manquant dans le fichier .env");
        return res.status(500).json({ message: "Erreur de configuration serveur." });
    }

    try {
        // 3. Recherche de l'utilisateur par son e-mail (requête préparée anti-injection SQL)
        const sql = `
            SELECT id_utilisateur, nom_utilisateur, email_utilisateur, mot_de_passe, role
            FROM utilisateur
            WHERE email_utilisateur = ?
        `;
        const [rows] = await db.promise().query(sql, [email]);

        // Par sécurité, on renvoie le même message générique si l'e-mail n'existe pas
        // (évite qu'un attaquant puisse deviner quels comptes existent en base)
        if (rows.length === 0) {
            return res.status(401).json({ message: "Identifiants incorrects." });
        }

        const utilisateur = rows[0];

        // 4. Comparaison sécurisée du mot de passe saisi avec le hash bcrypt stocké en base
        const motDePasseValide = await bcrypt.compare(motDePasse, utilisateur.mot_de_passe);

        if (!motDePasseValide) {
            return res.status(401).json({ message: "Identifiants incorrects." });
        }

        // 5. Génération du jeton JWT contenant uniquement des informations non sensibles (payload)
        const token = jwt.sign(
            {
                id: utilisateur.id_utilisateur,
                email: utilisateur.email_utilisateur,
                role: utilisateur.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || '24h'
            }
        );

        // 6. Réponse JSON (on ne renvoie JAMAIS le champ mot_de_passe au front-end)
        return res.status(200).json({
            message: "Connexion réussie !",
            token,
            utilisateur: {
                id: utilisateur.id_utilisateur,
                nom: utilisateur.nom_utilisateur,
                email: utilisateur.email_utilisateur,
                role: utilisateur.role
            }
        });
    } catch (error) {
        console.error("❌ Erreur lors de la connexion :", error);
        return res.status(500).json({ message: "Erreur serveur lors de la connexion." });
    }
};