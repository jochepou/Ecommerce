const express = require("express");
const router = express.Router();

// Rutas de productos (consistencia: usar plural)
const productosRoutes = require("../v1/productos.routes");
router.use("/productos", productosRoutes);

// Rutas de usuarios
const usuariosRoutes = require("../v1/usuarios.routes");
router.use("/usuarios", usuariosRoutes);

// Rutas de roles
const rolesRoutes = require("../v1/roles.routes");
router.use("/roles", rolesRoutes);

// Ruta específica de v2 - ejemplo de versionado
router.get("/info", (req, res) => {
    res.json({
        success: true,
        version: "2.0",
        message: "API v2 - Versión mejorada",
        features: [
            "Mismas funcionalidades que v1",
            "Preparada para futuras mejoras",
            "Estructura consistente"
        ]
    });
});

module.exports = router;
