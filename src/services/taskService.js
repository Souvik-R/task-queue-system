const taskModel = require('../models/Task');
const helpers = require('../utils/helpers');
const logger = require('../utils/logger');

const queueModel = require('../models/Queue');
const rateLimiterService = require('./rateLimiterService');
const metricsService = require('./metricsService');
const queueService = require('./queueService');

const queue = queueModel.createQueue();
const rateLimiter = rateLimiterService.createRateLimiter();
const metricsServiceInstance = metricsService.createMetricsService();
const queueServiceInstance = queueService.createQueueService(queue, rateLimiter, metricsServiceInstance);

let taskIdCounter = 1;

function createTask(taskData) {
  const errors = helpers.validateTaskData(taskData);
  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }

  const taskId = `task_${taskIdCounter++}_${Date.now()}`;
  const task = taskModel.createTask(
    taskId,
    taskData.type,
    taskData.payload,
    taskData.priority
  );

  queueServiceInstance.addTask(task);
  return task;
}

function getTask(taskId) {
  const task = queueServiceInstance.getTask(taskId);
  if (!task) {
    throw new Error('Task not found');
  }
  return task;
}

function getAllTasks(filters = {}) {
  let tasks = queueServiceInstance.getAllTasks();
  
  if (filters.status) {
    tasks = tasks.filter(task => task.status === filters.status);
  }
  
  if (filters.type) {
    tasks = tasks.filter(task => task.type === filters.type);
  }
  
  if (filters.priority) {
    tasks = tasks.filter(task => task.priority === filters.priority);
  }
  
  tasks.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  return tasks;
}

function cancelTask(taskId) {
  const task = queueServiceInstance.cancelTask(taskId);
  if (!task) {
    throw new Error('Task not found');
  }
  return task;
}

function getTasksPaginated(filters = {}, page = 1, limit = 10) {
  const tasks = getAllTasks(filters);
  return helpers.paginate(tasks, page, limit);
}

function getSystemMetrics() {
  const metrics = queueServiceInstance.getMetrics();
  const queueStats = queueServiceInstance.getQueueStats();
  const rateLimitStatus = queueServiceInstance.getRateLimitStatus();
  const processingStatus = queueServiceInstance.getProcessingStatus();

  return {
    ...metrics,
    queueSize: queueStats,
    rateLimit: rateLimitStatus,
    processing: processingStatus
  };
}

function getHealthStatus() {
  const queueStats = queueServiceInstance.getQueueStats();
  const processingStatus = queueServiceInstance.getProcessingStatus();

  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    queue: queueStats,
    processing: processingStatus
  };
}

module.exports = {
  createTask,
  getTask,
  getAllTasks,
  cancelTask,
  getTasksPaginated,
  getSystemMetrics,
  getHealthStatus
};