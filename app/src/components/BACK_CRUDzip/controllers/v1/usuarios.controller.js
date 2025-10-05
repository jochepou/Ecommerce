const { UsuarioModel, RolModel } = require("../../models/index.model");
const { validationResult } = require('express-validator');

// Obtener todos los usuarios
const getUsuarios = async (req, res) => {
    try {
        console.log("GET /usuarios v1");
        
        const { page = 1, limit = 10 } = req.query;
        const offset = (page - 1) * limit;                

        const usuarios = await UsuarioModel.findAndCountAll({
            include: [{
                model: RolModel,
                attributes: ['id', 'codigo', 'descripcion']
            }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });
        
        res.json({
            success: true,
            data: usuarios.rows,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(usuarios.count / limit),
                totalItems: usuarios.count,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (err) {
        console.error("Error en getUsuarios:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudieron obtener los usuarios"
        });
    }
};

// Obtener un usuario por ID
const getUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("GET /usuarios/:id v1", { id });
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: "ID de usuario inválido"
            });
        }
        
        const usuario = await UsuarioModel.findByPk(id, {
            include: [{
                model: RolModel,
                attributes: ['id', 'codigo', 'descripcion']
            }]
        });
        
        if (!usuario) {
            return res.status(404).json({
                success: false,
                error: "Usuario no encontrado"
            });
        }
        
        res.json({
            success: true,
            data: usuario
        });
    } catch (err) {
        console.error("Error en getUsuario:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo obtener el usuario"
        });
    }
};

// Crear un nuevo usuario
const createUsuario = async (req, res) => {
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
        
        const { nombre, email, rolId } = req.body;
        
        // Verificar que el rol existe
        const rol = await RolModel.findByPk(rolId);
        if (!rol) {
            return res.status(400).json({
                success: false,
                error: "Rol no encontrado"
            });
        }
        
        const nuevoUsuario = await UsuarioModel.create({
            nombre,
            email,
            rolId
        });
        
        // Obtener el usuario con el rol incluido
        const usuarioCompleto = await UsuarioModel.findByPk(nuevoUsuario.id, {
            include: [{
                model: RolModel,
                attributes: ['id', 'codigo', 'descripcion']
            }]
        });
        
        res.status(201).json({
            success: true,
            data: usuarioCompleto,
            message: "Usuario creado exitosamente"
        });
    } catch (err) {
        console.error("Error en createUsuario:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo crear el usuario"
        });
    }
};

// Actualizar un usuario
const updateUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Verificar errores de validación
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({
                success: false,
                error: "Datos de entrada inválidos",
                details: errors.array()
            });
        }
        
        const usuario = await UsuarioModel.findByPk(id);
        if (!usuario) {
            return res.status(404).json({
                success: false,
                error: "Usuario no encontrado"
            });
        }
        
        // Si se está actualizando el rol, verificar que existe
        if (req.body.rolId) {
            const rol = await RolModel.findByPk(req.body.rolId);
            if (!rol) {
                return res.status(400).json({
                    success: false,
                    error: "Rol no encontrado"
                });
            }
        }
        
        await usuario.update(req.body);
        
        // Obtener el usuario actualizado con el rol incluido
        const usuarioActualizado = await UsuarioModel.findByPk(id, {
            include: [{
                model: RolModel,
                attributes: ['id', 'codigo', 'descripcion']
            }]
        });
        
        res.json({
            success: true,
            data: usuarioActualizado,
            message: "Usuario actualizado exitosamente"
        });
    } catch (err) {
        console.error("Error en updateUsuario:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo actualizar el usuario"
        });
    }
};

// Eliminar un usuario
const deleteUsuario = async (req, res) => {
    try {
        const { id } = req.params;
        
        const usuario = await UsuarioModel.findByPk(id);
        if (!usuario) {
            return res.status(404).json({
                success: false,
                error: "Usuario no encontrado"
            });
        }
        
        await usuario.destroy();
        
        res.json({
            success: true,
            message: "Usuario eliminado exitosamente"
        });
    } catch (err) {
        console.error("Error en deleteUsuario:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo eliminar el usuario"
        });
    }
};

module.exports = {
    getUsuarios,
    getUsuario,
    createUsuario,
    updateUsuario,
    deleteUsuario
};
