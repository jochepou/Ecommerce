const jwt = require('jsonwebtoken');
const Usuario = require('../models/usuario.model');
const Rol = require('../models/rol.model');

const protect = async (req, res, next) => {
  let token;

  // asi lllega :  "Bearer ADSFGSERFGDFGHDF2346545674sdSDFGSDFG"

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Obtener token del header
      token = req.headers.authorization.split(' ')[1];

      // Verificar el token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Adjuntar el usuario y su rol al request
      req.usuario = await Usuario.findByPk(decoded.id, {
        attributes: { exclude: ['password'] },
        include: {
          model: Rol,
          attributes: ['id', 'codigo', 'descripcion']
        }
      });

      if (!req.usuario) {
        return res.status(401).json({ success: false, message: 'Usuario no encontrado' });
      }

      next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Token expirado' });
        }
        console.error(error);
        return res.status(401).json({ success: false, message: 'No autorizado, token inválido' });
    }
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'No autorizado, no hay token' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.usuario || !req.usuario.Rol || !roles.includes(req.usuario.Rol.codigo)) {
      return res.status(403).json({ success: false, message: 'No tienes permiso para realizar esta acción' });
    }
    next();
  };
};

module.exports = { protect, authorize };
