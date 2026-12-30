const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { verifierToken, verifierAdmin } = require('../middlewares/authMiddleware');

// ==========================================
// ROUTE PUBLIQUE (Formulaire de contact)
// ==========================================
router.post('/', contactController.sendEmail);

// ==========================================
// ROUTES PROTÉGÉES (Administration des messages)
// ==========================================

// GET /api/contact : lister tous les messages reçus
router.get('/', verifierToken, verifierAdmin, contactController.getAllMessages);

// PATCH /api/contact/:id/lu : basculer le statut lu / non lu d'un message
router.patch('/:id/lu', verifierToken, verifierAdmin, contactController.toggleMessageLu);

// DELETE /api/contact/:id : supprimer un message
router.delete('/:id', verifierToken, verifierAdmin, contactController.deleteMessage);

module.exports = router;