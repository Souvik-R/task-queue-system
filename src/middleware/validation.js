const constants = require('../config/constants');

function validateTask(req, res, next) {
  const { type, payload, priority } = req.body;
  const errors = [];

  if (!type) {
    errors.push('Task type is required');
  } else if (!Object.values(constants.TASK_TYPES).includes(type)) {
    errors.push(`Task type must be one of: ${Object.values(constants.TASK_TYPES).join(', ')}`);
  }

  if (!payload) {
    errors.push('Payload is required');
  } else if (typeof payload !== 'object') {
    errors.push('Payload must be an object');
  }

  if (priority && !Object.values(constants.TASK_PRIORITIES).includes(priority)) {
    errors.push(`Priority must be one of: ${Object.values(constants.TASK_PRIORITIES).join(', ')}`);
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      error: `Validation failed: ${errors.join(', ')}`
    });
  }

  next();
}

function validateQueryParams(req, res, next) {
  const { status, type, priority, page, limit } = req.query;

  if (status && !Object.values(constants.TASK_STATUS).includes(status)) {
    return res.status(400).json({
      success: false,
      error: `Invalid status filter. Must be one of: ${Object.values(constants.TASK_STATUS).join(', ')}`
    });
  }

  if (type && !Object.values(constants.TASK_TYPES).includes(type)) {
    return res.status(400).json({
      success: false,
      error: `Invalid type filter. Must be one of: ${Object.values(constants.TASK_TYPES).join(', ')}`
    });
  }

  if (priority && !Object.values(constants.TASK_PRIORITIES).includes(priority)) {
    return res.status(400).json({
      success: false,
      error: `Invalid priority filter. Must be one of: ${Object.values(constants.TASK_PRIORITIES).join(', ')}`
    });
  }

  if (page && (isNaN(parseInt(page)) || parseInt(page) < 1)) {
    return res.status(400).json({
      success: false,
      error: 'Page must be a positive integer'
    });
  }

  if (limit && (isNaN(parseInt(limit)) || parseInt(limit) < 1 || parseInt(limit) > 100)) {
    return res.status(400).json({
      success: false,
      error: 'Limit must be a positive integer between 1 and 100'
    });
  }

  next();
}

module.exports = {
  validateTask,
  validateQueryParams
};