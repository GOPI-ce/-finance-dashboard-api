const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbRun, dbGet, dbAll } = require('../config/database');
const { AuthenticationError, ConflictError, NotFoundError, errorMessages } = require('../utils/errors');
const { generateToken, JWT_SECRET } = require('../middleware/auth');

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

const verifyPassword = async (password, hashedPassword) => {
  return bcrypt.compare(password, hashedPassword);
};

const register = async (username, email, password, roleId) => {
  try {
    // Check if user already exists
    const existingUser = await dbGet(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUser) {
      throw new ConflictError(errorMessages.USER_EXISTS);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Get role and its permissions
    const role = await dbGet('SELECT * FROM roles WHERE id = ?', [roleId]);
    if (!role) {
      throw new NotFoundError('Role');
    }

    // Create user
    const result = await dbRun(
      'INSERT INTO users (username, email, password, role_id, status) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, roleId, 'active']
    );

    const permissions = JSON.parse(role.permissions);
    const token = generateToken(result.id, roleId, permissions);

    return {
      user: {
        id: result.id,
        username,
        email,
        roleId,
        role: role.name
      },
      token
    };
  } catch (error) {
    throw error;
  }
};

const login = async (username, password) => {
  try {
    // Find user
    const user = await dbGet(
      `SELECT u.*, r.name as role_name, r.permissions FROM users u 
       JOIN roles r ON u.role_id = r.id 
       WHERE u.username = ?`,
      [username]
    );

    if (!user) {
      throw new AuthenticationError(errorMessages.INVALID_CREDENTIALS);
    }

    // Check if user is active
    if (user.status !== 'active') {
      throw new AuthenticationError(errorMessages.INACTIVE_USER);
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password);
    if (!isPasswordValid) {
      throw new AuthenticationError(errorMessages.INVALID_CREDENTIALS);
    }

    // Generate token
    const permissions = JSON.parse(user.permissions);
    const token = generateToken(user.id, user.role_id, permissions);

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        roleId: user.role_id,
        role: user.role_name
      },
      token
    };
  } catch (error) {
    throw error;
  }
};

module.exports = {
  register,
  login,
  hashPassword,
  verifyPassword
};
