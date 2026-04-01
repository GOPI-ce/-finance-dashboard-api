const jwt = require('jsonwebtoken');
const { AuthenticationError, AuthorizationError, errorMessages } = require('../utils/errors');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    throw new AuthenticationError(errorMessages.INVALID_TOKEN);
  }
};

const generateToken = (userId, roleId, permissions) => {
  return jwt.sign(
    { userId, roleId, permissions },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

const authMiddleware = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthenticationError(errorMessages.TOKEN_MISSING);
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    res.status(401).json({ error: errorMessages.INVALID_TOKEN });
  }
};

const requirePermission = (requiredPermissions) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthenticationError();
      }

      const userPermissions = req.user.permissions || [];
      const hasPermission = requiredPermissions.some(perm => userPermissions.includes(perm));

      if (!hasPermission) {
        throw new AuthorizationError(errorMessages.INSUFFICIENT_PERMISSIONS);
      }

      next();
    } catch (error) {
      res.status(error.statusCode || 403).json({ error: error.message });
    }
  };
};

const requireRole = (requiredRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AuthenticationError();
      }

      // Roles are identified by role_id or we can add a role name field
      // For now using role_id mapping from database
      const roles = {
        1: 'admin',
        2: 'analyst',
        3: 'viewer'
      };

      const userRole = roles[req.user.roleId];
      const hasRole = requiredRoles.includes(userRole);

      if (!hasRole) {
        throw new AuthorizationError(errorMessages.INSUFFICIENT_PERMISSIONS);
      }

      next();
    } catch (error) {
      res.status(error.statusCode || 403).json({ error: error.message });
    }
  };
};

module.exports = {
  authMiddleware,
  requirePermission,
  requireRole,
  verifyToken,
  generateToken,
  JWT_SECRET
};
