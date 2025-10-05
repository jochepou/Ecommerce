const express = require("express");
const router = express.Router();
const rolController = require("../../controllers/v1/roles.controller");
const { body } = require('express-validator');
const { validateProductoId } = require("../../middleware/validation");

// Validación específica para roles
const validateRolCreate = [
    body('codigo')
        .notEmpty()
        .withMessage('El código es requerido')
        .isLength({ min: 2, max: 10 })
        .withMessage('El código debe tener entre 2 y 10 caracteres'),
    body('descripcion')
        .notEmpty()
        .withMessage('La descripción es requerida')
        .isLength({ min: 2, max: 100 })
        .withMessage('La descripción debe tener entre 2 y 100 caracteres')
];

// GET /api/v1/roles - Obtener todos los roles
router.get("/", rolController.getRoles);

// GET /api/v1/roles/:id - Obtener un rol por ID
router.get("/:id", validateProductoId, rolController.getRol);

// POST /api/v1/roles - Crear un nuevo rol
router.post("/", validateRolCreate, rolController.createRol);

module.exports = router;
