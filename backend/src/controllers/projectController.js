const { body } = require('express-validator');
const { Project, User, ProjectMember, Task } = require('../models');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// Validaciones para crear/actualizar proyecto
const projectValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('El nombre del proyecto es requerido')
    .isLength({ min: 2, max: 200 }).withMessage('El nombre debe tener entre 2 y 200 caracteres'),
  body('description')
    .optional()
    .trim()
];

// Validación para añadir miembro
const addMemberValidation = [
  body('userId')
    .notEmpty().withMessage('El ID del usuario es requerido')
    .isUUID().withMessage('ID de usuario inválido')
];

/**
 * @desc    Listar proyectos del usuario (como owner o member)
 * @route   GET /api/projects
 * @access  Private
 */
const getProjects = async (req, res, next) => {
  try {
    // Obtener proyectos donde el usuario es miembro
    const memberships = await ProjectMember.findAll({
      where: { userId: req.user.id },
      include: [{
        model: Project,
        as: 'project',
        include: [{
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        }]
      }]
    });

    const projects = memberships.map(m => ({
      ...m.project.toJSON(),
      myRole: m.role
    }));

    return successResponse(res, { projects }, 'Proyectos obtenidos exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Crear nuevo proyecto
 * @route   POST /api/projects
 * @access  Private
 */
const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    // Crear proyecto
    const project = await Project.create({
      name,
      description,
      ownerId: req.user.id
    });

    // Agregar al creador como miembro con rol owner
    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id,
      role: 'owner'
    });

    return successResponse(res, { project }, 'Proyecto creado exitosamente', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener proyecto con sus tareas y miembros
 * @route   GET /api/projects/:id
 * @access  Private (miembros del proyecto)
 */
const getProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'owner',
          attributes: ['id', 'name', 'email']
        },
        {
          model: User,
          as: 'members',
          attributes: ['id', 'name', 'email'],
          through: { attributes: ['role'] }
        },
        {
          model: Task,
          as: 'tasks',
          include: [{
            model: User,
            as: 'assignee',
            attributes: ['id', 'name', 'email']
          }]
        }
      ]
    });

    if (!project) {
      return errorResponse(res, 'Proyecto no encontrado', 404);
    }

    return successResponse(res, { 
      project,
      myRole: req.membership.role 
    }, 'Proyecto obtenido exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar proyecto
 * @route   PUT /api/projects/:id
 * @access  Private (solo owner)
 */
const updateProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;

    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return errorResponse(res, 'Proyecto no encontrado', 404);
    }

    // Actualizar campos
    if (name) project.name = name;
    if (description !== undefined) project.description = description;

    await project.save();

    return successResponse(res, { project }, 'Proyecto actualizado exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar proyecto
 * @route   DELETE /api/projects/:id
 * @access  Private (solo owner)
 */
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return errorResponse(res, 'Proyecto no encontrado', 404);
    }

    await project.destroy();

    return successResponse(res, null, 'Proyecto eliminado exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Añadir miembro al proyecto
 * @route   POST /api/projects/:id/members
 * @access  Private (solo owner)
 */
const addMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const projectId = req.params.id;

    // Verificar que el usuario existe
    const user = await User.findByPk(userId);
    if (!user) {
      return errorResponse(res, 'Usuario no encontrado', 404);
    }

    // Verificar que no sea ya miembro
    const existingMember = await ProjectMember.findOne({
      where: { projectId, userId }
    });
    if (existingMember) {
      return errorResponse(res, 'El usuario ya es miembro del proyecto', 409);
    }

    // Añadir miembro
    const membership = await ProjectMember.create({
      projectId,
      userId,
      role: 'member'
    });

    return successResponse(res, {
      member: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: membership.role
      }
    }, 'Miembro añadido exitosamente', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Quitar miembro del proyecto
 * @route   DELETE /api/projects/:id/members/:userId
 * @access  Private (solo owner)
 */
const removeMember = async (req, res, next) => {
  try {
    const { id: projectId, userId } = req.params;

    // No permitir que el owner se quite a sí mismo
    const project = await Project.findByPk(projectId);
    if (project.ownerId === userId) {
      return errorResponse(res, 'El owner no puede ser removido del proyecto', 400);
    }

    // Buscar membresía
    const membership = await ProjectMember.findOne({
      where: { projectId, userId }
    });
    if (!membership) {
      return errorResponse(res, 'El usuario no es miembro del proyecto', 404);
    }

    // Desasignar tareas del usuario en este proyecto
    await Task.update(
      { assignedTo: null },
      { where: { projectId, assignedTo: userId } }
    );

    await membership.destroy();

    return successResponse(res, null, 'Miembro removido exitosamente');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  projectValidation,
  addMemberValidation
};
