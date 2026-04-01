const express = require('express');
const router = express.Router();
const recordController = require('../controllers/recordController');
const { authMiddleware, requirePermission, requireRole } = require('../middleware/auth');
const { validateRequest, validateQuery } = require('../middleware/validateRequest');
const { recordCreateSchema, recordUpdateSchema, recordFilterSchema } = require('../utils/validators');

/**
 * POST /records
 * Create a new financial record
 * Body: { amount, type, category, date, description? }
 */
router.post(
  '/',
  authMiddleware,
  requirePermission(['create_records']),
  validateRequest(recordCreateSchema),
  recordController.createRecord
);

/**
 * GET /records/admin/all
 * Get all records (Admin only)
 */
router.get(
  '/admin/all',
  authMiddleware,
  requireRole(['admin']),
  validateQuery(recordFilterSchema),
  recordController.getAllRecords
);

/**
 * GET /records/user
 * Get user's records
 */
router.get(
  '/user',
  authMiddleware,
  requirePermission(['read_records']),
  validateQuery(recordFilterSchema),
  recordController.getUserRecords
);

/**
 * GET /records/:recordId
 * Get record by ID
 */
router.get(
  '/:recordId',
  authMiddleware,
  recordController.getRecord
);

/**
 * PUT /records/:recordId
 * Update a record
 * Body: { amount?, type?, category?, date?, description? }
 */
router.put(
  '/:recordId',
  authMiddleware,
  requirePermission(['update_records']),
  validateRequest(recordUpdateSchema),
  recordController.updateRecord
);

/**
 * DELETE /records/:recordId
 * Delete a record (soft delete)
 */
router.delete(
  '/:recordId',
  authMiddleware,
  requirePermission(['delete_records']),
  recordController.deleteRecord
);

module.exports = router;
