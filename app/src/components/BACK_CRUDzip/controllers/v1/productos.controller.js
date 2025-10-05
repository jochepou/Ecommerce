const { ProductoModel, CategoriaModel } = require("../../models/index.model");
const { validationResult } = require('express-validator');

// Obtener todos los productos
const getProductos = async (req, res) => {
    try {
        console.log("GET /productos v1");
        
        const { page = 1, limit = 10, categoriaId, activo = true } = req.query;
        const offset = (page - 1) * limit;
        
        const whereClause = { activo };
        if (categoriaId) {
            whereClause.categoriaId = categoriaId;
        }
        
        const productos = await ProductoModel.findAndCountAll({
            where: whereClause,
            include: [{
                model: CategoriaModel,
                as: 'categoria',
                attributes: ['id', 'nombre', 'descripcion']
            }],
            limit: parseInt(limit),
            offset: parseInt(offset),
            order: [['createdAt', 'DESC']]
        });
        
        res.json({
            success: true,
            data: productos.rows,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(productos.count / limit),
                totalItems: productos.count,
                itemsPerPage: parseInt(limit)
            }
        });
    } catch (err) {
        console.error("Error en getProductos:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudieron obtener los productos"
        });
    }
};

// Obtener un producto por ID
const getProducto = async (req, res) => {
    try {
        const { id } = req.params;
        console.log("GET /productos/:id v1", { id });
        
        if (!id || isNaN(id)) {
            return res.status(400).json({
                success: false,
                error: "ID de producto inválido"
            });
        }
        
        const producto = await ProductoModel.findByPk(id, {
            include: [{
                model: CategoriaModel,
                as: 'categoria',
                attributes: ['id', 'nombre', 'descripcion']
            }]
        });
        
        if (!producto) {
            return res.status(404).json({
                success: false,
                error: "Producto no encontrado"
            });
        }
        
        res.json({
            success: true,
            data: producto
        });
    } catch (err) {
        console.error("Error en getProducto:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo obtener el producto"
        });
    }
};

// Crear un nuevo producto
const createProducto = async (req, res) => {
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
        
        const { nombre, descripcion, precio, stock, categoriaId } = req.body;
        
        const nuevoProducto = await ProductoModel.create({
            nombre,
            descripcion,
            precio,
            stock,
            categoriaId
        });
        
        // Cargar la categoría asociada si existe
        if (categoriaId) {
            const productoConCategoria = await ProductoModel.findByPk(nuevoProducto.id, {
                include: [{
                    model: CategoriaModel,
                    as: 'categoria',
                    attributes: ['id', 'nombre', 'descripcion']
                }]
            });
            
            if (productoConCategoria) {
                return res.status(201).json({
                    success: true,
                    data: productoConCategoria,
                    message: "Producto creado exitosamente"
                });
            }
        }
        
        res.status(201).json({
            success: true,
            data: nuevoProducto,
            message: "Producto creado exitosamente"
        });
    } catch (err) {
        console.error("Error en createProducto:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo crear el producto"
        });
    }
};

// Actualizar un producto
const updateProducto = async (req, res) => {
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
        
        const producto = await ProductoModel.findByPk(id);
        if (!producto) {
            return res.status(404).json({
                success: false,
                error: "Producto no encontrado"
            });
        }
        
        await producto.update(req.body);
        
        res.json({
            success: true,
            data: producto,
            message: "Producto actualizado exitosamente"
        });
    } catch (err) {
        console.error("Error en updateProducto:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo actualizar el producto"
        });
    }
};

// Eliminar un producto (soft delete)
const deleteProducto = async (req, res) => {
    try {
        const { id } = req.params;
        
        const producto = await ProductoModel.findByPk(id);
        if (!producto) {
            return res.status(404).json({
                success: false,
                error: "Producto no encontrado"
            });
        }
        
        await producto.update({ activo: false });
        
        res.json({
            success: true,
            message: "Producto eliminado exitosamente"
        });
    } catch (err) {
        console.error("Error en deleteProducto:", err);
        res.status(500).json({ 
            success: false,
            error: "Error interno del servidor",
            message: "No se pudo eliminar el producto"
        });
    }
};

module.exports = {
    getProductos,
    getProducto,
    createProducto,
    updateProducto,
    deleteProducto
};