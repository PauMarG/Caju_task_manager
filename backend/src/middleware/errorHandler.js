const { errorResponse } = require('../utils/apiResponse');

/**
 * Middleware centralizado de manejo de errores
 * Captura todos los errores y devuelve respuestas consistentes
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Error de validación de Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
    return errorResponse(res, 'Error de validación', 400, errors);
  }

  // Error de constraint único de Sequelize (email duplicado, etc.)
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'campo';
    return errorResponse(res, `El ${field} ya está en uso`, 409);
  }

  // Error de JWT
  if (err.name === 'JsonWebTokenError') {
    return errorResponse(res, 'Token inválido', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return errorResponse(res, 'Token expirado', 401);
  }

  // Error personalizado con statusCode
  if (err.statusCode) {
    return errorResponse(res, err.message, err.statusCode);
  }

  // Error genérico del servidor
  return errorResponse(
    res,
    process.env.NODE_ENV === 'development' ? err.message : 'Error interno del servidor',
    500
  );
};

/**
 * Clase para crear errores personalizados con código HTTP
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { errorHandler, AppError };
