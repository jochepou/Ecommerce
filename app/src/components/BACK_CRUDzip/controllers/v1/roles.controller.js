const { RolModel } = require("../../models/index.model");
const { validationResult } = require('express-validator');

// Obtener todos los roles
const getRoles = async (req, res) => {
    try {
        console.log("GET /roles v1");
        
        const roles = await RolModel.findAll({
            order: [['codigo', 'ASC']]
        });
        
        res.json({
            success: true,
            data: roles
        });
    } catch (err) {
        console.error("Error en getRoles:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudieron obtener los roles"
        });
    }
};

// Obtener un rol por ID
const getRol = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("GET /roles/:id v1", { id });
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: "ID de rol inválido"
            });
        }
        
        const rol = await RolModel.findByPk(id);
        
        if (!rol) {
            return res.status(404).json({
                success: false,
                error: "Rol no encontrado"
            });
        }
        
        res.json({
            success: true,
            data: rol
        });
    } catch (err) {
        console.error("Error en getRol:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo obtener el rol"
        });
    }
};

// Crear un nuevo rol
const createRol = async (req, res) => {
    try {
        // Verificar errores de validación
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: "Datos de entrada inválidos",
                details: errors.array()
            });
        }
        
        const { codigo, descripcion } = req.body;
        
        const nuevoRol = await RolModel.create({
            codigo,
            descripcion
        });
        
        res.status(201).json({
            success: true,
            data: nuevoRol,
            message: "Rol creado exitosamente"
        });
    } catch (err) {
        console.error("Error en createRol:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo crear el rol"
        });
    }
};

module.exports = {
    getRoles,
    getRol,
    createRol
};
