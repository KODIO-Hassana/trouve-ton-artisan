const express = require('express');
const router = express.Router();
const categorieController = require('../controllers/categorieController');

// GET /api/categories : liste des catégories
router.get('/', categorieController.getAllCategories);

// GET /api/categories/specialites : liste complète des spécialités avec leur catégorie
router.get('/specialites', categorieController.getAllSpecialites);

module.exports = router;