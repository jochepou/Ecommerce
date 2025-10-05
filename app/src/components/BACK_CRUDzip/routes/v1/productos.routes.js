const express = require("express");
const router = express.Router();
const productoController = require("../../controllers/v1/productos.controller");
const { 
    validateProductoCreate, 
    validateProductoUpdate, 
    validateProductoId, 
    validatePagination 
} = require("../../middleware/validation");

// GET /api/v1/productos - Obtener todos los productos
router.get("/", validatePagination, productoController.getProductos);

// GET /api/v1/productos/:id - Obtener un producto por ID
router.get("/:id", validateProductoId, productoController.getProducto);

// POST /api/v1/productos - Crear un nuevo producto
router.post("/", validateProductoCreate, productoController.createProducto);

// PUT /api/v1/productos/:id - Actualizar un producto
router.put("/:id", validateProductoId, validateProductoUpdate, productoController.updateProducto);

// DELETE /api/v1/productos/:id - Eliminar un producto (soft delete)
router.delete("/:id", validateProductoId, productoController.deleteProducto);

module.exports = router;