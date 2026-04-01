const { ValidationError, errorMessages } = require('../utils/errors');

const validateRequest = (schema) => {
  return (req, res, next) => {
    // Validate request body
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const errors = {};
      error.details.forEach(detail => {
        errors[detail.path.join('.')] = detail.message;
      });
      return res.status(400).json({
        error: errorMessages.VALIDATION_FAILED,
        details: errors
      });
    }

    req.validatedBody = value;
    next();
  };
};

const validateQuery = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.query, { abortEarly: false });

    if (error) {
      const errors = {};
      error.details.forEach(detail => {
        errors[detail.path.join('.')] = detail.message;
      });
      return res.status(400).json({
        error: errorMessages.VALIDATION_FAILED,
        details: errors
      });
    }

    req.validatedQuery = value;
    next();
  };
};

module.exports = {
  validateRequest,
  validateQuery
};
