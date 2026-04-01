const userService = require('../services/userService');
const { asyncHandler } = require('../middleware/errorHandler');

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  
  res.status(200).json({
    message: 'Users retrieved successfully',
    data: users
  });
});

const getUserById = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  const user = await userService.getUserById(userId);
  
  res.status(200).json({
    message: 'User retrieved successfully',
    data: user
  });
});

const updateUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const updateData = req.validatedBody;
  
  const user = await userService.updateUser(userId, updateData);
  
  res.status(200).json({
    message: 'User updated successfully',
    data: user
  });
});

const deleteUser = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  const result = await userService.deleteUser(userId);
  
  res.status(200).json({
    message: result.message,
    data: result
  });
});

const changeStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body;
  
  const user = await userService.changeUserStatus(userId, status);
  
  res.status(200).json({
    message: 'User status updated successfully',
    data: user
  });
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  changeStatus
};
