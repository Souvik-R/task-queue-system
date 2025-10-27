const constants = require('../config/constants');

function createQueue() {
  return {
    queues: {
      [constants.TASK_PRIORITIES.HIGH]: [],
      [constants.TASK_PRIORITIES.MEDIUM]: [],
      [constants.TASK_PRIORITIES.LOW]: []
    },
    processing: new Map(),
    tasks: new Map()
  };
}

function addTaskToQueue(queue, task) {
  queue.tasks.set(task.id, task);
  queue.queues[task.priority].push(task.id);
}

function getNextTaskFromQueue(queue) {
  const priorities = [
    constants.TASK_PRIORITIES.HIGH,
    constants.TASK_PRIORITIES.MEDIUM,
    constants.TASK_PRIORITIES.LOW
  ];
  
  for (const priority of priorities) {
    if (queue.queues[priority].length > 0) {
      const taskId = queue.queues[priority].shift();
      const task = queue.tasks.get(taskId);
      
      if (task && task.status === constants.TASK_STATUS.PENDING) {
        return task;
      }
    }
  }
  
  return null;
}

function addTaskToProcessing(queue, task) {
  queue.processing.set(task.id, task);
}

function removeTaskFromProcessing(queue, taskId) {
  queue.processing.delete(taskId);
}

function getProcessingCount(queue) {
  return queue.processing.size;
}

function getTaskFromQueue(queue, taskId) {
  return queue.tasks.get(taskId);
}

function getAllTasksFromQueue(queue) {
  return Array.from(queue.tasks.values());
}

function cancelTaskInQueue(queue, taskId) {
  const task = queue.tasks.get(taskId);
  if (!task) return null;

  if (task.status === constants.TASK_STATUS.PENDING) {
    const taskQueue = queue.queues[task.priority];
    const index = taskQueue.indexOf(taskId);
    if (index > -1) {
      taskQueue.splice(index, 1);
    }
  }

  return task;
}

function getQueueStats(queue) {
  return {
    [constants.TASK_PRIORITIES.HIGH]: queue.queues[constants.TASK_PRIORITIES.HIGH].length,
    [constants.TASK_PRIORITIES.MEDIUM]: queue.queues[constants.TASK_PRIORITIES.MEDIUM].length,
    [constants.TASK_PRIORITIES.LOW]: queue.queues[constants.TASK_PRIORITIES.LOW].length,
    processing: queue.processing.size,
    total: queue.tasks.size
  };
}

module.exports = {
  createQueue,
  addTaskToQueue,
  getNextTaskFromQueue,
  addTaskToProcessing,
  removeTaskFromProcessing,
  getProcessingCount,
  getTaskFromQueue,
  getAllTasksFromQueue,
  cancelTaskInQueue,
  getQueueStats
};