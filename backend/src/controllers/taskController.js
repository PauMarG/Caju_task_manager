const { body } = require('express-validator');
const { Task, User, ProjectMember } = require('../models');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// Validaciones para crear/actualizar tarea
const taskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('El título de la tarea es requerido')
    .isLength({ min: 2, max: 255 }).withMessage('El título debe tener entre 2 y 255 caracteres'),
  body('description')
    .optional()
    .trim(),
  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'done']).withMessage('Estado inválido'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Prioridad inválida'),
  body('assignedTo')
    .optional({ nullable: true })
    .isUUID().withMessage('ID de usuario inválido'),
  body('dueDate')
    .optional({ nullable: true })
    .isDate().withMessage('Fecha inválida')
];

// Validación para cambiar estado
const statusValidation = [
  body('status')
    .notEmpty().withMessage('El estado es requerido')
    .isIn(['todo', 'in_progress', 'done']).withMessage('Estado inválido')
];

/**
 * @desc    Listar tareas del proyecto
 * @route   GET /api/projects/:id/tasks
 * @access  Private (miembros del proyecto)
 */
const getTasks = async (req, res, next) => {
  try {
    const tasks = await Task.findAll({
      where: { projectId: req.params.id },
      include: [{
        model: User,
        as: 'assignee',
        attributes: ['id', 'name', 'email']
      }],
      order: [['createdAt', 'DESC']]
    });

    return successResponse(res, { tasks }, 'Tareas obtenidas exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Crear nueva tarea
 * @route   POST /api/projects/:id/tasks
 * @access  Private (miembros del proyecto)
 */
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate } = req.body;
    const projectId = req.params.id;

    // Si hay assignedTo, verificar que sea miembro del proyecto
    if (assignedTo) {
      const isMember = await ProjectMember.findOne({
        where: { projectId, userId: assignedTo }
      });
      if (!isMember) {
        return errorResponse(res, 'El usuario asignado no es miembro del proyecto', 400);
      }
    }

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      projectId,
      assignedTo: assignedTo || null,
      dueDate: dueDate || null
    });

    // Cargar la relación assignee para la respuesta
    const taskWithAssignee = await Task.findByPk(task.id, {
      include: [{
        model: User,
        as: 'assignee',
        attributes: ['id', 'name', 'email']
      }]
    });

    return successResponse(res, { task: taskWithAssignee }, 'Tarea creada exitosamente', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Obtener tarea por ID
 * @route   GET /api/projects/:id/tasks/:tid
 * @access  Private (miembros del proyecto)
 */
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: {
        id: req.params.tid,
        projectId: req.params.id
      },
      include: [{
        model: User,
        as: 'assignee',
        attributes: ['id', 'name', 'email']
      }]
    });

    if (!task) {
      return errorResponse(res, 'Tarea no encontrada', 404);
    }

    return successResponse(res, { task }, 'Tarea obtenida exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Actualizar tarea
 * @route   PUT /api/projects/:id/tasks/:tid
 * @access  Private (miembros del proyecto)
 */
const updateTask = async (req, res, next) => {
  try {
    const { title, description, status, priority, assignedTo, dueDate } = req.body;
    const projectId = req.params.id;

    const task = await Task.findOne({
      where: {
        id: req.params.tid,
        projectId
      }
    });

    if (!task) {
      return errorResponse(res, 'Tarea no encontrada', 404);
    }

    // Si hay assignedTo, verificar que sea miembro del proyecto
    if (assignedTo) {
      const isMember = await ProjectMember.findOne({
        where: { projectId, userId: assignedTo }
      });
      if (!isMember) {
        return errorResponse(res, 'El usuario asignado no es miembro del proyecto', 400);
      }
    }

    // Actualizar campos
    if (title) task.title = title;
    if (description !== undefined) task.description = description;
    if (status) task.status = status;
    if (priority) task.priority = priority;
    if (assignedTo !== undefined) task.assignedTo = assignedTo || null;
    if (dueDate !== undefined) task.dueDate = dueDate || null;

    await task.save();

    // Cargar la relación assignee para la respuesta
    const updatedTask = await Task.findByPk(task.id, {
      include: [{
        model: User,
        as: 'assignee',
        attributes: ['id', 'name', 'email']
      }]
    });

    return successResponse(res, { task: updatedTask }, 'Tarea actualizada exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Eliminar tarea
 * @route   DELETE /api/projects/:id/tasks/:tid
 * @access  Private (miembros del proyecto)
 */
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findOne({
      where: {
        id: req.params.tid,
        projectId: req.params.id
      }
    });

    if (!task) {
      return errorResponse(res, 'Tarea no encontrada', 404);
    }

    await task.destroy();

    return successResponse(res, null, 'Tarea eliminada exitosamente');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cambiar estado de tarea (para drag-and-drop)
 * @route   PATCH /api/projects/:id/tasks/:tid/status
 * @access  Private (miembros del proyecto)
 */
const updateTaskStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const task = await Task.findOne({
      where: {
        id: req.params.tid,
        projectId: req.params.id
      }
    });

    if (!task) {
      return errorResponse(res, 'Tarea no encontrada', 404);
    }

    task.status = status;
    await task.save();

    // Cargar la relación assignee para la respuesta
    const updatedTask = await Task.findByPk(task.id, {
      include: [{
        model: User,
        as: 'assignee',
        attributes: ['id', 'name', 'email']
      }]
    });

    return successResponse(res, { task: updatedTask }, 'Estado actualizado exitosamente');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  taskValidation,
  statusValidation
};
