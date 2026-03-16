const jwt = require('jsonwebtoken');
const { User, Project, ProjectMember } = require('../models');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Middleware PROTECT: Verifica que el usuario esté autenticado
 * Extrae el token del header Authorization y adjunta req.user
 */
const protect = async (req, res, next) => {
  try {
    let token;

    // Obtener token del header
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return errorResponse(res, 'No autorizado, token no proporcionado', 401);
    }

    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Buscar usuario
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return errorResponse(res, 'Usuario no encontrado', 401);
    }

    // Adjuntar usuario a la request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return errorResponse(res, 'Token inválido', 401);
    }
    if (error.name === 'TokenExpiredError') {
      return errorResponse(res, 'Token expirado', 401);
    }
    next(error);
  }
};

/**
 * Middleware AUTHORIZE: Verifica permisos sobre un proyecto
 * Debe usarse después de protect y con :id en la ruta
 * @param {...string} roles - Roles permitidos ('owner', 'member')
 */
const authorize = (...roles) => {
  return async (req, res, next) => {
    try {
      const projectId = req.params.id;
      const userId = req.user.id;

      // Buscar la membresía del usuario en el proyecto
      const membership = await ProjectMember.findOne({
        where: { projectId, userId }
      });

      if (!membership) {
        return errorResponse(res, 'No tienes acceso a este proyecto', 403);
      }

      // Verificar si el rol del usuario está en los roles permitidos
      if (roles.length > 0 && !roles.includes(membership.role)) {
        return errorResponse(
          res,
          'No tienes permisos para realizar esta acción',
          403
        );
      }

      // Adjuntar membresía a la request para uso posterior
      req.membership = membership;
      next();
    } catch (error) {
      next(error);
    }
  };
};

/**
 * Middleware para verificar que el usuario es miembro del proyecto (cualquier rol)
 */
const isMember = authorize('owner', 'member');

/**
 * Middleware para verificar que el usuario es owner del proyecto
 */
const isOwner = authorize('owner');

module.exports = { protect, authorize, isMember, isOwner };
