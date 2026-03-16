/**
 * Formatea respuestas consistentes para la API
 * Todas las respuestas siguen el formato: { success, data, message }
 */

const successResponse = (res, data = null, message = 'Operación exitosa', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    data,
    message
  });
};

const errorResponse = (res, message = 'Error del servidor', statusCode = 500, errors = null) => {
  const response = {
    success: false,
    data: null,
    message
  };
  
  // Añadir errores de validación si existen
  if (errors) {
    response.errors = errors;
  }
  
  return res.status(statusCode).json(response);
};

module.exports = { successResponse, errorResponse };
