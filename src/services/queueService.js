const constants = require('../config/constants');
const helpers = require('../utils/helpers');
const logger = require('../utils/logger');
const taskModel = require('../models/Task');
const queueModel = require('../models/Queue');

function createQueueService(queue, rateLimiter, metricsService) {
  let isProcessing = false;
  let processorInterval;

  async function processTask(task) {
    if (!rateLimiter.checkLimit(task.type)) {
      logger.warn(`Rate limit exceeded, requeuing task: ${task.id}`);
      queue.queues[task.priority].unshift(task.id);
      taskModel.updateTaskStatus(task, constants.TASK_STATUS.PENDING);
      return;
    }

    taskModel.incrementAttempts(task);
    const oldStatus = task.status;
    taskModel.updateTaskStatus(task, constants.TASK_STATUS.PROCESSING);
    metricsService.recordTaskStatusChange(oldStatus, task.status, task.type);
    
    queueModel.addTaskToProcessing(queue, task);
    logger.info(`Started processing task: ${task.id}`, { type: task.type, attempt: task.attempts });

    try {
      const delay = helpers.getProcessingDelay(task.type);
      logger.debug(`Task ${task.id} processing delay: ${delay}ms`);

      await new Promise((resolve, reject) => {
        setTimeout(() => {
          if (Math.random() < 0.2 && task.attempts < task.maxAttempts) {
            reject(new Error(`Simulated processing failure for ${task.type} task`));
          } else {
            resolve();
          }
        }, delay);
      });

      const oldStatus = task.status;
      taskModel.updateTaskStatus(task, constants.TASK_STATUS.COMPLETED);
      metricsService.recordTaskStatusChange(oldStatus, task.status, task.type);
      metricsService.recordProcessingTime(task);
      
      logger.info(`Task completed successfully: ${task.id}`);

    } catch (error) {
      logger.error(`Task processing failed: ${task.id}`, error);
      
      if (taskModel.canRetry(task)) {
        const oldStatus = task.status;
        taskModel.updateTaskStatus(task, constants.TASK_STATUS.PENDING);
        taskModel.setTaskError(task, error);
        metricsService.recordTaskStatusChange(oldStatus, task.status, task.type);
        
        queue.queues[task.priority].push(task.id);
        logger.info(`Task requeued for retry: ${task.id}`, { attempt: task.attempts });
      } else {
        const oldStatus = task.status;
        taskModel.updateTaskStatus(task, constants.TASK_STATUS.FAILED);
        taskModel.setTaskError(task, error);
        metricsService.recordTaskStatusChange(oldStatus, task.status, task.type);
        metricsService.recordProcessingTime(task);
        
        logger.error(`Task failed after ${task.attempts} attempts: ${task.id}`, error);
      }
    } finally {
      queueModel.removeTaskFromProcessing(queue, task.id);
    }
  }

  function startProcessor() {
    if (isProcessing) {
      logger.warn('Task processor is already running');
      return;
    }
    
    isProcessing = true;
    logger.info('Task processor started');

    processorInterval = setInterval(() => {
      try {
        if (queueModel.getProcessingCount(queue) < constants.QUEUE_CONFIG.MAX_CONCURRENT_TASKS) {
          const task = queueModel.getNextTaskFromQueue(queue);
          
          if (task) {
            processTask(task).catch(error => {
              logger.error(`Unhandled error in task processor for task: ${task.id}`, error);
            });
          }
        }
      } catch (error) {
        logger.error('Error in task processor loop', error);
      }
    }, constants.QUEUE_CONFIG.PROCESSOR_INTERVAL);
  }

  function stopProcessor() {
    isProcessing = false;
    if (processorInterval) {
      clearInterval(processorInterval);
    }
    logger.info('Task processor stopped');
  }

  function addTask(task) {
    queueModel.addTaskToQueue(queue, task);
    metricsService.recordTaskCreation(task);
    logger.info(`New task added to queue: ${task.id}`, { 
      type: task.type, 
      priority: task.priority 
    });
  }

  function getTask(taskId) {
    return queueModel.getTaskFromQueue(queue, taskId);
  }

  function getAllTasks() {
    return queueModel.getAllTasksFromQueue(queue);
  }

  function cancelTask(taskId) {
    const task = queueModel.cancelTaskInQueue(queue, taskId);
    
    if (task && task.status === constants.TASK_STATUS.PENDING) {
      const oldStatus = task.status;
      taskModel.updateTaskStatus(task, constants.TASK_STATUS.CANCELLED);
      metricsService.recordTaskStatusChange(oldStatus, task.status, task.type);
      logger.info(`Task cancelled: ${taskId}`);
    }
    
    return task;
  }

  function getQueueStats() {
    return queueModel.getQueueStats(queue);
  }

  function getMetrics() {
    return metricsService.getMetrics();
  }

  function getRateLimitStatus() {
    return rateLimiter.getRateLimitStatus();
  }

  function getProcessingStatus() {
    return {
      isProcessing: isProcessing,
      concurrentTasks: queueModel.getProcessingCount(queue),
      maxConcurrent: constants.QUEUE_CONFIG.MAX_CONCURRENT_TASKS
    };
  }

  startProcessor();

  return {
    addTask,
    getTask,
    getAllTasks,
    cancelTask,
    getQueueStats,
    getMetrics,
    getRateLimitStatus,
    getProcessingStatus,
    stopProcessor
  };
}

module.exports = {
  createQueueService
};