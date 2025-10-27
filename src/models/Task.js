const constants = require('../config/constants');

function createTask(id, type, payload, priority = constants.TASK_PRIORITIES.MEDIUM) {
  return {
    id,
    type,
    payload,
    priority,
    status: constants.TASK_STATUS.PENDING,
    createdAt: new Date(),
    updatedAt: new Date(),
    startedAt: null,
    completedAt: null,
    attempts: 0,
    maxAttempts: constants.QUEUE_CONFIG.MAX_RETRY_ATTEMPTS,
    error: null
  };
}

function updateTaskStatus(task, status) {
  task.status = status;
  task.updatedAt = new Date();
  
  if (status === constants.TASK_STATUS.PROCESSING && !task.startedAt) {
    task.startedAt = new Date();
  }
  
  if (status === constants.TASK_STATUS.COMPLETED || status === constants.TASK_STATUS.FAILED) {
    task.completedAt = new Date();
  }
}

function canRetry(task) {
  return task.attempts < task.maxAttempts && task.status === constants.TASK_STATUS.FAILED;
}

function incrementAttempts(task) {
  task.attempts++;
}

function setTaskError(task, error) {
  task.error = error instanceof Error ? error.message : error;
}

function taskToJSON(task) {
  return {
    id: task.id,
    type: task.type,
    payload: task.payload,
    priority: task.priority,
    status: task.status,
    attempts: task.attempts,
    maxAttempts: task.maxAttempts,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    startedAt: task.startedAt,
    completedAt: task.completedAt,
    error: task.error
  };
}

module.exports = {
  createTask,
  updateTaskStatus,
  canRetry,
  incrementAttempts,
  setTaskError,
  taskToJSON
};