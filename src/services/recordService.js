const { dbRun, dbGet, dbAll } = require('../config/database');
const { NotFoundError } = require('../utils/errors');

const createRecord = async (userId, amount, type, category, date, description) => {
  try {
    const result = await dbRun(
      `INSERT INTO financial_records (user_id, amount, type, category, date, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, amount, type, category, date, description || null]
    );

    return getRecordById(result.id);
  } catch (error) {
    throw error;
  }
};

const getRecordById = async (recordId) => {
  try {
    const record = await dbGet(
      `SELECT * FROM financial_records WHERE id = ? AND is_deleted = 0`,
      [recordId]
    );

    if (!record) {
      throw new NotFoundError('Financial Record');
    }

    return record;
  } catch (error) {
    throw error;
  }
};

const getUserRecords = async (userId, filters = {}) => {
  try {
    let query = `
      SELECT * FROM financial_records 
      WHERE user_id = ? AND is_deleted = 0
    `;
    const params = [userId];

    // Apply filters
    if (filters.type) {
      query += ` AND type = ?`;
      params.push(filters.type);
    }

    if (filters.category) {
      query += ` AND category = ?`;
      params.push(filters.category);
    }

    if (filters.startDate) {
      query += ` AND date >= ?`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ` AND date <= ?`;
      params.push(filters.endDate);
    }

    query += ` ORDER BY date DESC`;

    // Pagination
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const records = await dbAll(query, params);

    // Get total count
    let countQuery = `
      SELECT COUNT(*) as count FROM financial_records 
      WHERE user_id = ? AND is_deleted = 0
    `;
    const countParams = [userId];

    if (filters.type) {
      countQuery += ` AND type = ?`;
      countParams.push(filters.type);
    }
    if (filters.category) {
      countQuery += ` AND category = ?`;
      countParams.push(filters.category);
    }
    if (filters.startDate) {
      countQuery += ` AND date >= ?`;
      countParams.push(filters.startDate);
    }
    if (filters.endDate) {
      countQuery += ` AND date <= ?`;
      countParams.push(filters.endDate);
    }

    const countResult = await dbGet(countQuery, countParams);

    return {
      data: records,
      pagination: {
        page,
        limit,
        total: countResult.count,
        pages: Math.ceil(countResult.count / limit)
      }
    };
  } catch (error) {
    throw error;
  }
};

const updateRecord = async (recordId, userId, updateData) => {
  try {
    // Verify record belongs to user
    const record = await dbGet(
      'SELECT * FROM financial_records WHERE id = ? AND user_id = ? AND is_deleted = 0',
      [recordId, userId]
    );

    if (!record) {
      throw new NotFoundError('Financial Record');
    }

    // Build update query
    const updates = [];
    const values = [];

    if (updateData.amount !== undefined) {
      updates.push('amount = ?');
      values.push(updateData.amount);
    }
    if (updateData.type !== undefined) {
      updates.push('type = ?');
      values.push(updateData.type);
    }
    if (updateData.category !== undefined) {
      updates.push('category = ?');
      values.push(updateData.category);
    }
    if (updateData.date !== undefined) {
      updates.push('date = ?');
      values.push(updateData.date);
    }
    if (updateData.description !== undefined) {
      updates.push('description = ?');
      values.push(updateData.description);
    }

    if (updates.length === 0) {
      return record;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(recordId, userId);

    await dbRun(
      `UPDATE financial_records SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
      values
    );

    return getRecordById(recordId);
  } catch (error) {
    throw error;
  }
};

const deleteRecord = async (recordId, userId) => {
  try {
    // Verify record belongs to user
    const record = await dbGet(
      'SELECT * FROM financial_records WHERE id = ? AND user_id = ? AND is_deleted = 0',
      [recordId, userId]
    );

    if (!record) {
      throw new NotFoundError('Financial Record');
    }

    // Soft delete
    await dbRun(
      'UPDATE financial_records SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [recordId]
    );

    return { message: 'Record deleted successfully' };
  } catch (error) {
    throw error;
  }
};

const getAllRecords = async (filters = {}) => {
  try {
    let query = `
      SELECT * FROM financial_records 
      WHERE is_deleted = 0
    `;
    const params = [];

    if (filters.user_id) {
      query += ` AND user_id = ?`;
      params.push(filters.user_id);
    }

    if (filters.type) {
      query += ` AND type = ?`;
      params.push(filters.type);
    }

    if (filters.category) {
      query += ` AND category = ?`;
      params.push(filters.category);
    }

    if (filters.startDate) {
      query += ` AND date >= ?`;
      params.push(filters.startDate);
    }

    if (filters.endDate) {
      query += ` AND date <= ?`;
      params.push(filters.endDate);
    }

    query += ` ORDER BY date DESC`;

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    query += ` LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const records = await dbAll(query, params);

    // Get total count
    let countQuery = `SELECT COUNT(*) as count FROM financial_records WHERE is_deleted = 0`;
    const countParams = [];

    if (filters.user_id) {
      countQuery += ` AND user_id = ?`;
      countParams.push(filters.user_id);
    }
    if (filters.type) {
      countQuery += ` AND type = ?`;
      countParams.push(filters.type);
    }
    if (filters.category) {
      countQuery += ` AND category = ?`;
      countParams.push(filters.category);
    }
    if (filters.startDate) {
      countQuery += ` AND date >= ?`;
      countParams.push(filters.startDate);
    }
    if (filters.endDate) {
      countQuery += ` AND date <= ?`;
      countParams.push(filters.endDate);
    }

    const countResult = await dbGet(countQuery, countParams);

    return {
      data: records,
      pagination: {
        page,
        limit,
        total: countResult.count,
        pages: Math.ceil(countResult.count / limit)
      }
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  createRecord,
  getRecordById,
  getUserRecords,
  updateRecord,
  deleteRecord,
  getAllRecords
};
