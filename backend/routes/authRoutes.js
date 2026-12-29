const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifierToken, verifierAdmin } = require('../middlewares/authMiddleware');

// Route publique : authentifie un utilisateur et renvoie son jeton JWT
router.post('/login', authController.login);

// Route protégée (test de session Admin) : passe par les deux vigiles avant de répondre
router.get('/me', verifierToken, verifierAdmin, (req, res) => {
    res.status(200).json({
        message: "Accès administrateur autorisé.",
        utilisateur: req.utilisateur
    });
});

module.exports = router;