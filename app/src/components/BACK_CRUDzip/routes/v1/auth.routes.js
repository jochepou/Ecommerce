const express = require('express');
const router = express.Router();
const authController = require('../../controllers/v1/auth.controller');

// POST /api/v1/auth/register - Registrar un nuevo usuario
router.post('/register', authController.register);

// POST /api/v1/auth/login - Iniciar sesión
router.post('/login', authController.login);

// POST /api/v1/auth/refresh-token - Refrescar el token de acceso
router.post('/refresh-token', authController.refreshToken);

module.exports = router;
