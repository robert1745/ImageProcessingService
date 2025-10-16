const express = require('express');
const { authRateLimit } = require('../middleware/rateLimiting');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post('/register', authRateLimit, register);
router.post('/login', authRateLimit, login);

module.exports = router;