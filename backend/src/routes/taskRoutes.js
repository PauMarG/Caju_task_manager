const express = require('express');
// mergeParams: true permite acceder a req.params.id del router padre (projectId)
const router = express.Router({ mergeParams: true });
const {
  getTasks,
  createTask,
  getTask,
  updateTask,
  deleteTask,
  updateTaskStatus,
  taskValidation,
  statusValidation
} = require('../controllers/taskController');
const validate = require('../middleware/validate');

// Todas las rutas ya están protegidas y verificadas como miembro
// desde projectRoutes.js

router.get('/', getTasks);
router.post('/', taskValidation, validate, createTask);
router.get('/:tid', getTask);
router.put('/:tid', taskValidation, validate, updateTask);
router.delete('/:tid', deleteTask);
router.patch('/:tid/status', statusValidation, validate, updateTaskStatus);

module.exports = router;
