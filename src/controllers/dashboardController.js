const dashboardService = require('../services/dashboardService');
const { asyncHandler } = require('../middleware/errorHandler');

const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  
  const summary = await dashboardService.getUserSummary(userId);
  
  res.status(200).json({
    message: 'Dashboard summary retrieved successfully',
    data: summary
  });
});

const getUserCategoryWiseSummary = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  
  const categories = await dashboardService.getUserCategoryWiseSummary(userId);
  
  res.status(200).json({
    message: 'Category wise summary retrieved successfully',
    data: categories
  });
});

const getUserMonthlyTrends = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { months = 6 } = req.query;
  
  const trends = await dashboardService.getUserMonthlyTrends(userId, parseInt(months));
  
  res.status(200).json({
    message: 'Monthly trends retrieved successfully',
    data: trends
  });
});

const getUserRecentActivity = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { limit = 10 } = req.query;
  
  const activity = await dashboardService.getUserRecentActivity(userId, parseInt(limit));
  
  res.status(200).json({
    message: 'Recent activity retrieved successfully',
    data: activity
  });
});

const getAdminDashboard = asyncHandler(async (req, res) => {
  const summary = await dashboardService.getGlobalSummary();
  
  res.status(200).json({
    message: 'Global dashboard summary retrieved successfully',
    data: summary
  });
});

const getAdminCategoryWiseSummary = asyncHandler(async (req, res) => {
  const categories = await dashboardService.getGlobalCategoryWiseSummary();
  
  res.status(200).json({
    message: 'Global category wise summary retrieved successfully',
    data: categories
  });
});

const getAdminMonthlyTrends = asyncHandler(async (req, res) => {
  const { months = 6 } = req.query;
  
  const trends = await dashboardService.getGlobalMonthlyTrends(parseInt(months));
  
  res.status(200).json({
    message: 'Global monthly trends retrieved successfully',
    data: trends
  });
});

const getTopIncomeCategories = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { limit = 5 } = req.query;
  
  const categories = await dashboardService.getTopIncomeCategories(userId, parseInt(limit));
  
  res.status(200).json({
    message: 'Top income categories retrieved successfully',
    data: categories
  });
});

const getTopExpenseCategories = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const { limit = 5 } = req.query;
  
  const categories = await dashboardService.getTopExpenseCategories(userId, parseInt(limit));
  
  res.status(200).json({
    message: 'Top expense categories retrieved successfully',
    data: categories
  });
});

module.exports = {
  getUserDashboard,
  getUserCategoryWiseSummary,
  getUserMonthlyTrends,
  getUserRecentActivity,
  getAdminDashboard,
  getAdminCategoryWiseSummary,
  getAdminMonthlyTrends,
  getTopIncomeCategories,
  getTopExpenseCategories
};
