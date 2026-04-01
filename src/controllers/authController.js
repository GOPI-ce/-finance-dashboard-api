const authService = require('../services/authService');
const { asyncHandler } = require('../middleware/errorHandler');

const register = asyncHandler(async (req, res) => {
  const { username, email, password, role_id } = req.validatedBody;
  
  const result = await authService.register(username, email, password, role_id);
  
  res.status(201).json({
    message: 'User registered successfully',
    data: result
  });
});

const login = asyncHandler(async (req, res) => {
  const { username, password } = req.validatedBody;
  
  const result = await authService.login(username, password);
  
  res.status(200).json({
    message: 'Login successful',
    data: result
  });
});

module.exports = {
  register,
  login
};
