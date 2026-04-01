const Joi = require('joi');

// User validation schemas
const userCreateSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role_id: Joi.number().integer().required()
});

const userUpdateSchema = Joi.object({
  username: Joi.string().alphanum().min(3).max(30),
  email: Joi.string().email(),
  role_id: Joi.number().integer(),
  status: Joi.string().valid('active', 'inactive')
}).min(1);

const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});

// Financial record validation schemas
const recordCreateSchema = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().max(50).required(),
  date: Joi.date().required(),
  description: Joi.string().max(500)
});

const recordUpdateSchema = Joi.object({
  amount: Joi.number().positive(),
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string().max(50),
  date: Joi.date(),
  description: Joi.string().max(500)
}).min(1);

const recordFilterSchema = Joi.object({
  type: Joi.string().valid('income', 'expense'),
  category: Joi.string(),
  startDate: Joi.date(),
  endDate: Joi.date(),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

// Validation function
const validate = (schema, data) => {
  const { error, value } = schema.validate(data, { abortEarly: false });
  return { error, value };
};

module.exports = {
  validate,
  userCreateSchema,
  userUpdateSchema,
  loginSchema,
  recordCreateSchema,
  recordUpdateSchema,
  recordFilterSchema
};
