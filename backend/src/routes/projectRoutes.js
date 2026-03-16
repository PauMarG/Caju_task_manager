const express = require('express');
const router = express.Router();
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
  projectValidation,
  addMemberValidation
} = require('../controllers/projectController');
const { protect, isMember, isOwner } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Importar rutas de tareas
const taskRoutes = require('./taskRoutes');

// Todas las rutas requieren autenticación
router.use(protect);

// Rutas de proyectos
router.get('/', getProjects);
router.post('/', projectValidation, validate, createProject);
router.get('/:id', isMember, getProject);
router.put('/:id', isOwner, projectValidation, validate, updateProject);
router.delete('/:id', isOwner, deleteProject);

// Rutas de miembros
router.post('/:id/members', isOwner, addMemberValidation, validate, addMember);
router.delete('/:id/members/:userId', isOwner, removeMember);

// Montar rutas de tareas bajo /projects/:id/tasks
router.use('/:id/tasks', isMember, taskRoutes);

module.exports = router;
