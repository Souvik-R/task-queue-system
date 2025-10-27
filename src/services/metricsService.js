const constants = require('../config/constants');

function createMetricsService() {
  const metrics = {
    processed: 0,
    byStatus: {
      [constants.TASK_STATUS.PENDING]: 0,
      [constants.TASK_STATUS.PROCESSING]: 0,
      [constants.TASK_STATUS.COMPLETED]: 0,
      [constants.TASK_STATUS.FAILED]: 0,
      [constants.TASK_STATUS.CANCELLED]: 0
    },
    processingTimes: {
      [constants.TASK_TYPES.EMAIL]: [],
      [constants.TASK_TYPES.SMS]: [],
      [constants.TASK_TYPES.WEBHOOK]: []
    },
    totalByType: {
      [constants.TASK_TYPES.EMAIL]: 0,
      [constants.TASK_TYPES.SMS]: 0,
      [constants.TASK_TYPES.WEBHOOK]: 0
    }
  };

  return {
    recordTaskCreation(task) {
      metrics.byStatus[task.status]++;
      metrics.totalByType[task.type]++;
    },

    recordTaskStatusChange(oldStatus, newStatus, taskType) {
      if (oldStatus) {
        metrics.byStatus[oldStatus]--;
      }
      metrics.byStatus[newStatus]++;
      
      if (newStatus === constants.TASK_STATUS.COMPLETED || newStatus === constants.TASK_STATUS.FAILED) {
        metrics.processed++;
      }
    },

    recordProcessingTime(task) {
      if (task.startedAt && task.completedAt) {
        const processingTime = task.completedAt - task.startedAt;
        metrics.processingTimes[task.type].push(processingTime);
        
        if (metrics.processingTimes[task.type].length > 1000) {
          metrics.processingTimes[task.type].shift();
        }
      }
    },

    getMetrics() {
      const avgProcessingTime = {};
      
      for (const [type, times] of Object.entries(metrics.processingTimes)) {
        if (times.length > 0) {
          avgProcessingTime[type] = times.reduce((a, b) => a + b, 0) / times.length;
        } else {
          avgProcessingTime[type] = 0;
        }
      }
      
      return {
        processed: metrics.processed,
        byStatus: metrics.byStatus,
        byType: metrics.totalByType,
        avgProcessingTime,
        processingTimes: metrics.processingTimes
      };
    },

    reset() {
      metrics.processed = 0;
      metrics.byStatus = {
        [constants.TASK_STATUS.PENDING]: 0,
        [constants.TASK_STATUS.PROCESSING]: 0,
        [constants.TASK_STATUS.COMPLETED]: 0,
        [constants.TASK_STATUS.FAILED]: 0,
        [constants.TASK_STATUS.CANCELLED]: 0
      };
      metrics.processingTimes = {
        [constants.TASK_TYPES.EMAIL]: [],
        [constants.TASK_TYPES.SMS]: [],
        [constants.TASK_TYPES.WEBHOOK]: []
      };
      metrics.totalByType = {
        [constants.TASK_TYPES.EMAIL]: 0,
        [constants.TASK_TYPES.SMS]: 0,
        [constants.TASK_TYPES.WEBHOOK]: 0
      };
    }
  };
}

module.exports = {
  createMetricsService
};