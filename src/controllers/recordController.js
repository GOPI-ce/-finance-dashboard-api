const recordService = require('../services/recordService');
const { asyncHandler } = require('../middleware/errorHandler');

const createRecord = asyncHandler(async (req, res) => {
  const { amount, type, category, date, description } = req.validatedBody;
  const userId = req.user.userId;
  
  const record = await recordService.createRecord(
    userId,
    amount,
    type,
    category,
    date,
    description
  );
  
  res.status(201).json({
    message: 'Record created successfully',
    data: record
  });
});

const getRecord = asyncHandler(async (req, res) => {
  const { recordId } = req.params;
  
  const record = await recordService.getRecordById(recordId);
  
  res.status(200).json({
    message: 'Record retrieved successfully',
    data: record
  });
});

const getUserRecords = asyncHandler(async (req, res) => {
  const userId = req.user.userId;
  const filters = req.validatedQuery;
  
  const result = await recordService.getUserRecords(userId, filters);
  
  res.status(200).json({
    message: 'Records retrieved successfully',
    data: result.data,
    pagination: result.pagination
  });
});

const getAllRecords = asyncHandler(async (req, res) => {
  const filters = req.validatedQuery;
  
  const result = await recordService.getAllRecords(filters);
  
  res.status(200).json({
    message: 'Records retrieved successfully',
    data: result.data,
    pagination: result.pagination
  });
});

const updateRecord = asyncHandler(async (req, res) => {
  const { recordId } = req.params;
  const userId = req.user.userId;
  const updateData = req.validatedBody;
  
  const record = await recordService.updateRecord(recordId, userId, updateData);
  
  res.status(200).json({
    message: 'Record updated successfully',
    data: record
  });
});

const deleteRecord = asyncHandler(async (req, res) => {
  const { recordId } = req.params;
  const userId = req.user.userId;
  
  const result = await recordService.deleteRecord(recordId, userId);
  
  res.status(200).json({
    message: result.message,
    data: result
  });
});

module.exports = {
  createRecord,
  getRecord,
  getUserRecords,
  getAllRecords,
  updateRecord,
  deleteRecord
};
