const constants = require('../config/constants');

function getRandomDelay(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function validateTaskData(data) {
  const errors = [];
  
  if (!data.type) {
    errors.push('Task type is required');
  } else if (!Object.values(constants.TASK_TYPES).includes(data.type)) {
    errors.push(`Task type must be one of: ${Object.values(constants.TASK_TYPES).join(', ')}`);
  }
  
  if (!data.payload) {
    errors.push('Payload is required');
  }
  
  if (data.priority && !Object.values(constants.TASK_PRIORITIES).includes(data.priority)) {
    errors.push(`Priority must be one of: ${Object.values(constants.TASK_PRIORITIES).join(', ')}`);
  }
  
  return errors;
}

function paginate(array, page, limit) {
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  
  return {
    data: array.slice(startIndex, endIndex),
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: array.length,
      totalPages: Math.ceil(array.length / limit)
    }
  };
}

function getProcessingDelay(taskType) {
  const delayConfig = constants.PROCESSING_DELAYS[taskType];
  if (!delayConfig) return 3000;
  
  return getRandomDelay(delayConfig.min, delayConfig.max);
}

module.exports = {
  getRandomDelay,
  validateTaskData,
  paginate,
  getProcessingDelay
};