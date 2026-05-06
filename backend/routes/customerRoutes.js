const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { register, login, getAll, update, remove } = require('../controllers/customerController');

router.post('/register', register);
router.post('/login', login);

// Protected routes (require valid JWT)
router.get('/', auth, getAll);
router.put('/:id', auth, update);
router.delete('/:id', auth, remove);

module.exports = router;
