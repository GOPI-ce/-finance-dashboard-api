const { dbGet, dbAll } = require('../config/database');

const getUserSummary = async (userId) => {
  try {
    const summary = await dbGet(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
        COUNT(*) as total_records
      FROM financial_records
      WHERE user_id = ? AND is_deleted = 0
    `, [userId]);

    const balance = (summary.total_income || 0) - (summary.total_expenses || 0);

    return {
      total_income: summary.total_income || 0,
      total_expenses: summary.total_expenses || 0,
      net_balance: balance,
      total_records: summary.total_records || 0
    };
  } catch (error) {
    throw error;
  }
};

const getUserCategoryWiseSummary = async (userId) => {
  try {
    const categories = await dbAll(`
      SELECT
        category,
        type,
        COUNT(*) as count,
        SUM(amount) as total
      FROM financial_records
      WHERE user_id = ? AND is_deleted = 0
      GROUP BY category, type
      ORDER BY total DESC
    `, [userId]);

    return categories;
  } catch (error) {
    throw error;
  }
};

const getUserMonthlyTrends = async (userId, months = 6) => {
  try {
    const trends = await dbAll(`
      SELECT
        strftime('%Y-%m', date) as month,
        type,
        SUM(amount) as total,
        COUNT(*) as count
      FROM financial_records
      WHERE user_id = ? AND is_deleted = 0
        AND date >= date('now', '-${months} months')
      GROUP BY strftime('%Y-%m', date), type
      ORDER BY month DESC
    `, [userId]);

    return trends;
  } catch (error) {
    throw error;
  }
};

const getUserRecentActivity = async (userId, limit = 10) => {
  try {
    const activity = await dbAll(`
      SELECT *
      FROM financial_records
      WHERE user_id = ? AND is_deleted = 0
      ORDER BY date DESC, updated_at DESC
      LIMIT ?
    `, [userId, limit]);

    return activity;
  } catch (error) {
    throw error;
  }
};

const getGlobalSummary = async () => {
  try {
    const summary = await dbGet(`
      SELECT
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses,
        COUNT(*) as total_records,
        COUNT(DISTINCT user_id) as total_users
      FROM financial_records
      WHERE is_deleted = 0
    `);

    const balance = (summary.total_income || 0) - (summary.total_expenses || 0);

    return {
      total_income: summary.total_income || 0,
      total_expenses: summary.total_expenses || 0,
      net_balance: balance,
      total_records: summary.total_records || 0,
      total_users: summary.total_users || 0
    };
  } catch (error) {
    throw error;
  }
};

const getGlobalCategoryWiseSummary = async () => {
  try {
    const categories = await dbAll(`
      SELECT
        category,
        type,
        COUNT(*) as count,
        SUM(amount) as total
      FROM financial_records
      WHERE is_deleted = 0
      GROUP BY category, type
      ORDER BY total DESC
    `);

    return categories;
  } catch (error) {
    throw error;
  }
};

const getGlobalMonthlyTrends = async (months = 6) => {
  try {
    const trends = await dbAll(`
      SELECT
        strftime('%Y-%m', date) as month,
        type,
        SUM(amount) as total,
        COUNT(*) as count
      FROM financial_records
      WHERE is_deleted = 0
        AND date >= date('now', '-${months} months')
      GROUP BY strftime('%Y-%m', date), type
      ORDER BY month DESC
    `);

    return trends;
  } catch (error) {
    throw error;
  }
};

const getTopIncomeCategories = async (userId, limit = 5) => {
  try {
    const categories = await dbAll(`
      SELECT
        category,
        SUM(amount) as total,
        COUNT(*) as count,
        AVG(amount) as average
      FROM financial_records
      WHERE user_id = ? AND is_deleted = 0 AND type = 'income'
      GROUP BY category
      ORDER BY total DESC
      LIMIT ?
    `, [userId, limit]);

    return categories;
  } catch (error) {
    throw error;
  }
};

const getTopExpenseCategories = async (userId, limit = 5) => {
  try {
    const categories = await dbAll(`
      SELECT
        category,
        SUM(amount) as total,
        COUNT(*) as count,
        AVG(amount) as average
      FROM financial_records
      WHERE user_id = ? AND is_deleted = 0 AND type = 'expense'
      GROUP BY category
      ORDER BY total DESC
      LIMIT ?
    `, [userId, limit]);

    return categories;
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getUserSummary,
  getUserCategoryWiseSummary,
  getUserMonthlyTrends,
  getUserRecentActivity,
  getGlobalSummary,
  getGlobalCategoryWiseSummary,
  getGlobalMonthlyTrends,
  getTopIncomeCategories,
  getTopExpenseCategories
};
