const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validateRequest } = require('../middleware/validateRequest');
const { userCreateSchema, loginSchema } = require('../utils/validators');

/**
 * POST /auth/register
 * Register a new user
 * Body: { username, email, password, role_id }
 */
router.post('/register', validateRequest(userCreateSchema), authController.register);

/**
 * POST /auth/login
 * Login user
 * Body: { username, password }
 */
router.post('/login', validateRequest(loginSchema), authController.login);

module.exports = router;
