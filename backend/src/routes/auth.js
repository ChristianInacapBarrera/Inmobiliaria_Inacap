const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const verificarToken = require('../middleware/auth');
const verificarRol = require('../middleware/role');

// POST /api/auth/login
router.post('/login', authController.login);

// POST /api/auth/registrar
router.post('/registrar', authController.registrar);

// GET /api/auth/perfil
router.get('/perfil', verificarToken, authController.obtenerPerfil);

// GET /api/auth/propietarios - Solo admin
router.get('/propietarios', verificarToken, verificarRol('admin'), authController.obtenerPropietarios);

module.exports = router;
