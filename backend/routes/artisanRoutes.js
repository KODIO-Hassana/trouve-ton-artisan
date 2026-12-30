const express = require('express');
const router = express.Router();

// Importation du contrôleur artisans et des middlewares d'authentification / rôle Admin
const artisanController = require('../controllers/artisanController');
const { verifierToken, verifierAdmin } = require('../middlewares/authMiddleware');

// ==========================================
// ROUTES PUBLIQUES (Lecture seule)
// ==========================================

// GET /api/artisans : liste de tous les artisans
router.get('/', artisanController.getAllArtisans);

// GET /api/artisans/categorie/:categorie : filtrage par catégorie (placé AVANT /:id)
router.get('/categorie/:categorie', artisanController.getArtisansByCategory);

// GET /api/artisans/:id : fiche détaillée d'un artisan
router.get('/:id', artisanController.getArtisanById);

// ==========================================
// ROUTES PROTÉGÉES (Administration CRUD)
// ==========================================

// POST /api/artisans : créer un nouvel artisan (réservé à l'admin)
router.post('/', verifierToken, verifierAdmin, artisanController.createArtisan);

// PUT /api/artisans/:id : modifier un artisan existant (réservé à l'admin)
router.put('/:id', verifierToken, verifierAdmin, artisanController.updateArtisan);

// DELETE /api/artisans/:id : supprimer un artisan (réservé à l'admin)
router.delete('/:id', verifierToken, verifierAdmin, artisanController.deleteArtisan);

module.exports = router;