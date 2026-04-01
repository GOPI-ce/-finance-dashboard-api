const { dbRun, dbGet, dbAll } = require('../config/database');
const { NotFoundError, ConflictError, errorMessages } = require('../utils/errors');
const { hashPassword } = require('./authService');

const getAllUsers = async () => {
  try {
    const users = await dbAll(`
      SELECT u.id, u.username, u.email, u.role_id, u.status, u.created_at, r.name as role_name
      FROM users u
      JOIN roles r ON u.role_id = r.id
      ORDER BY u.created_at DESC
    `);
    return users;
  } catch (error) {
    throw error;
  }
};

const getUserById = async (userId) => {
  try {
    const user = await dbGet(`
      SELECT u.id, u.username, u.email, u.role_id, u.status, u.created_at, r.name as role_name, r.permissions
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `, [userId]);

    if (!user) {
      throw new NotFoundError('User');
    }

    return {
      ...user,
      permissions: JSON.parse(user.permissions)
    };
  } catch (error) {
    throw error;
  }
};

const updateUser = async (userId, updateData) => {
  try {
    // Check if user exists
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      throw new NotFoundError('User');
    }

    // Check for duplicate username or email
    if (updateData.username || updateData.email) {
      const existing = await dbGet(
        'SELECT id FROM users WHERE (username = ? OR email = ?) AND id != ?',
        [updateData.username || user.username, updateData.email || user.email, userId]
      );
      if (existing) {
        throw new ConflictError('Username or email already exists');
      }
    }

    // Build update query
    const updates = [];
    const values = [];

    if (updateData.username !== undefined) {
      updates.push('username = ?');
      values.push(updateData.username);
    }
    if (updateData.email !== undefined) {
      updates.push('email = ?');
      values.push(updateData.email);
    }
    if (updateData.role_id !== undefined) {
      updates.push('role_id = ?');
      values.push(updateData.role_id);
    }
    if (updateData.status !== undefined) {
      updates.push('status = ?');
      values.push(updateData.status);
    }

    if (updates.length === 0) {
      return user;
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    await dbRun(
      `UPDATE users SET ${updates.join(', ')} WHERE id = ?`,
      values
    );

    return getUserById(userId);
  } catch (error) {
    throw error;
  }
};

const deleteUser = async (userId) => {
  try {
    const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      throw new NotFoundError('User');
    }

    await dbRun('DELETE FROM users WHERE id = ?', [userId]);
    return { message: 'User deleted successfully' };
  } catch (error) {
    throw error;
  }
};

const changeUserStatus = async (userId, status) => {
  try {
    if (!['active', 'inactive'].includes(status)) {
      throw new Error('Invalid status');
    }

    const user = await dbGet('SELECT * FROM users WHERE id = ?', [userId]);
    if (!user) {
      throw new NotFoundError('User');
    }

    await dbRun(
      'UPDATE users SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, userId]
    );

    return getUserById(userId);
  } catch (error) {
    throw error;
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  changeUserStatus
};
