const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, requirePermission, requireRole } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validateRequest');
const { userUpdateSchema } = require('../utils/validators');

/**
 * GET /users
 * Get all users (Admin only)
 */
router.get(
  '/',
  authMiddleware,
  requireRole(['admin']),
  userController.getAllUsers
);

/**
 * GET /users/:userId
 * Get user by ID
 */
router.get(
  '/:userId',
  authMiddleware,
  userController.getUserById
);

/**
 * PUT /users/:userId
 * Update user (Admin only)
 * Body: { username?, email?, role_id?, status? }
 */
router.put(
  '/:userId',
  authMiddleware,
  requireRole(['admin']),
  validateRequest(userUpdateSchema),
  userController.updateUser
);

/**
 * DELETE /users/:userId
 * Delete user (Admin only)
 */
router.delete(
  '/:userId',
  authMiddleware,
  requireRole(['admin']),
  userController.deleteUser
);

/**
 * PATCH /users/:userId/status
 * Change user status (Admin only)
 * Body: { status: 'active' | 'inactive' }
 */
router.patch(
  '/:userId/status',
  authMiddleware,
  requireRole(['admin']),
  userController.changeStatus
);

module.exports = router;
