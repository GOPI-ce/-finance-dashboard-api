class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

class ValidationError extends AppError {
  constructor(message, errors = {}) {
    super(message, 400);
    this.errors = errors;
  }
}

class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401);
  }
}

class AuthorizationError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403);
  }
}

class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(`${resource} not found`, 404);
  }
}

class ConflictError extends AppError {
  constructor(message) {
    super(message, 409);
  }
}

const errorMessages = {
  INVALID_CREDENTIALS: 'Invalid username or password',
  USER_EXISTS: 'User already exists',
  USER_NOT_FOUND: 'User not found',
  RECORD_NOT_FOUND: 'Record not found',
  ROLE_NOT_FOUND: 'Role not found',
  INSUFFICIENT_PERMISSIONS: 'You do not have permission to perform this action',
  INVALID_TOKEN: 'Invalid or expired token',
  TOKEN_MISSING: 'Token is required',
  INACTIVE_USER: 'User account is inactive',
  VALIDATION_FAILED: 'Validation failed',
  DATABASE_ERROR: 'Database error occurred'
};

module.exports = {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
  NotFoundError,
  ConflictError,
  errorMessages
};
