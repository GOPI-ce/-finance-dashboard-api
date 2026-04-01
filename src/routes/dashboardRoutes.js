const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authMiddleware, requirePermission, requireRole } = require('../middleware/auth');

/**
 * GET /dashboard/summary
 * Get user's dashboard summary
 */
router.get(
  '/summary',
  authMiddleware,
  requirePermission(['view_analytics']),
  dashboardController.getUserDashboard
);

/**
 * GET /dashboard/category-summary
 * Get category wise summary for user
 */
router.get(
  '/category-summary',
  authMiddleware,
  requirePermission(['view_analytics']),
  dashboardController.getUserCategoryWiseSummary
);

/**
 * GET /dashboard/monthly-trends
 * Get monthly trends for user
 * Query: { months?: number (default: 6) }
 */
router.get(
  '/monthly-trends',
  authMiddleware,
  requirePermission(['view_analytics']),
  dashboardController.getUserMonthlyTrends
);

/**
 * GET /dashboard/recent-activity
 * Get recent activity for user
 * Query: { limit?: number (default: 10) }
 */
router.get(
  '/recent-activity',
  authMiddleware,
  requirePermission(['view_analytics']),
  dashboardController.getUserRecentActivity
);

/**
 * GET /dashboard/top-income
 * Get top income categories for user
 * Query: { limit?: number (default: 5) }
 */
router.get(
  '/top-income',
  authMiddleware,
  requirePermission(['view_analytics']),
  dashboardController.getTopIncomeCategories
);

/**
 * GET /dashboard/top-expenses
 * Get top expense categories for user
 * Query: { limit?: number (default: 5) }
 */
router.get(
  '/top-expenses',
  authMiddleware,
  requirePermission(['view_analytics']),
  dashboardController.getTopExpenseCategories
);

/**
 * GET /dashboard/admin/summary
 * Get global dashboard summary (Admin only)
 */
router.get(
  '/admin/summary',
  authMiddleware,
  requireRole(['admin']),
  dashboardController.getAdminDashboard
);

/**
 * GET /dashboard/admin/category-summary
 * Get global category wise summary (Admin only)
 */
router.get(
  '/admin/category-summary',
  authMiddleware,
  requireRole(['admin']),
  dashboardController.getAdminCategoryWiseSummary
);

/**
 * GET /dashboard/admin/monthly-trends
 * Get global monthly trends (Admin only)
 * Query: { months?: number (default: 6) }
 */
router.get(
  '/admin/monthly-trends',
  authMiddleware,
  requireRole(['admin']),
  dashboardController.getAdminMonthlyTrends
);

module.exports = router;
