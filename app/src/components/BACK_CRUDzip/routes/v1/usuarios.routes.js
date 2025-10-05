const express = require("express");
const router = express.Router();
const usuarioController = require("../../controllers/v1/usuarios.controller");
const { 
    validateUsuarioCreate, 
    validateProductoId, 
    validatePagination 
} = require("../../middleware/validation");

const { protect, authorize } = require("../../middleware/auth.middleware");

// GET /api/v1/usuarios - Obtener todos los usuarios (Solo Admin)
router.get("/", protect, authorize('admin'), validatePagination, usuarioController.getUsuarios);

// GET /api/v1/usuarios/:id - Obtener un usuario por ID
router.get("/:id", protect, validateProductoId, usuarioController.getUsuario);

// POST /api/v1/usuarios - Crear un nuevo usuario (Solo Admin, el registro es en /auth/register)
router.post("/", protect, authorize('admin'), validateUsuarioCreate, usuarioController.createUsuario);

// PUT /api/v1/usuarios/:id - Actualizar un usuario
router.put("/:id", protect, validateProductoId, validateUsuarioCreate, usuarioController.updateUsuario);

// DELETE /api/v1/usuarios/:id - Eliminar un usuario (Solo Admin)
router.delete("/:id", protect, authorize('admin'), validateProductoId, usuarioController.deleteUsuario);

module.exports = router;
