const jwt = require('jsonwebtoken');

/**
 * Middleware 1 : Vérifie la présence et la validité du jeton JWT
 * Format attendu dans l'en-tête HTTP : Authorization: Bearer <token>
 */
exports.verifierToken = (req, res, next) => {
    // 1. Récupération de l'en-tête Authorization
    const authHeader = req.headers.authorization;

    // Si l'en-tête est absent ou ne commence pas par "Bearer ", on refuse l'accès (401 Unauthorized)
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: "Accès refusé : jeton d'authentification manquant."
        });
    }

    // Extraction du jeton seul (on retire le préfixe "Bearer ")
    const token = authHeader.split(' ')[1];

    // Vérification de sécurité côté serveur
    if (!process.env.JWT_SECRET) {
        console.error("❌ JWT_SECRET manquant dans le fichier .env");
        return res.status(500).json({ message: "Erreur de configuration serveur." });
    }

    try {
        // 2. Vérification de la signature cryptographique et de la date d'expiration du JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. On attache les infos du jeton (id, email, role) à la requête pour les contrôleurs suivants
        req.utilisateur = decoded;

        // Tout est valide : on laisse passer la requête vers l'étape suivante
        next();
    } catch (error) {
        // Jeton falsifié, corrompu ou expiré -> 401 Unauthorized
        return res.status(401).json({
            message: "Jeton invalide ou expiré. Veuillez vous reconnecter."
        });
    }
};

/**
 * Middleware 2 : Contrôle d'accès par rôle (RBAC)
 * À placer APRÈS verifierToken pour réserver une route aux seuls administrateurs
 */
exports.verifierAdmin = (req, res, next) => {
    // 403 Forbidden : l'utilisateur est bien connecté, mais n'a pas les droits suffisants
    if (!req.utilisateur || req.utilisateur.role !== 'admin') {
        return res.status(403).json({
            message: "Accès interdit : privilèges administrateur requis."
        });
    }

    next();
};