const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  updateUserValidation
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Todas las rutas requieren autenticación
router.use(protect);

router.get('/', getUsers);
router.get('/:id', getUser);
router.put('/:id', updateUserValidation, validate, updateUser);
router.delete('/:id', deleteUser);

module.exports = router;
