const { body } = require('express-validator');
const { User } = require('../models');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// Validaciones para actualizar usuario
const updateUserValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('El nombre debe tener entre 2 y 100 caracteres'),
  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Debe ser un email válido')
    .normalizeEmail(),
  body('password')
    .optional()
    .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres')
];

/**
 * @desc    Listar todos los usuarios
 * @route   GET /api/users
 * @access  Private
 */
const getUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'createdAt']
    });

    return successResponse(res, { users }, 'Usuarios obtenidos exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener usuario por ID
 * @route   GET /api/users/:id
 * @access  Private
 */
const getUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: ['id', 'name', 'email', 'createdAt']
    });

    if (!user) {
      return errorResponse(res, 'Usuario no encontrado', 404);
    }

    return successResponse(res, { user }, 'Usuario obtenido exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar usuario
 * @route   PUT /api/users/:id
 * @access  Private (solo el propio usuario)
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, password } = req.body;

    // Verificar que el usuario solo pueda editarse a sí mismo
    if (req.user.id !== id) {
      return errorResponse(res, 'No tienes permiso para editar este usuario', 403);
    }

    const user = await User.findByPk(id);
    if (!user) {
      return errorResponse(res, 'Usuario no encontrado', 404);
    }

    // Actualizar campos
    if (name) user.name = name;
    if (email) user.email = email;
    if (password) user.password = password;

    await user.save();

    return successResponse(res, { user: user.toJSON() }, 'Usuario actualizado exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar usuario
 * @route   DELETE /api/users/:id
 * @access  Private (solo el propio usuario)
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verificar que el usuario solo pueda eliminarse a sí mismo
    if (req.user.id !== id) {
      return errorResponse(res, 'No tienes permiso para eliminar este usuario', 403);
    }

    const user = await User.findByPk(id);
    if (!user) {
      return errorResponse(res, 'Usuario no encontrado', 404);
    }

    await user.destroy();

    return successResponse(res, null, 'Usuario eliminado exitosamente');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  updateUserValidation
};
