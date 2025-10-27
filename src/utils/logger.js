const constants = require('../config/constants');

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const currentLevel = LOG_LEVELS[constants.LOG_CONFIG.LEVEL] || LOG_LEVELS.info;

function shouldLog(level) {
  return LOG_LEVELS[level] <= currentLevel;
}

function info(message, data = null) {
  if (shouldLog('info')) {
    const timestamp = new Date().toISOString();
    console.log(`[INFO] ${timestamp} - ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
}

function error(message, error = null) {
  if (shouldLog('error')) {
    const timestamp = new Date().toISOString();
    console.error(`❌ [ERROR] ${timestamp} - ${message}`, error ? error.stack : '');
  }
}

function warn(message, data = null) {
  if (shouldLog('warn')) {
    const timestamp = new Date().toISOString();
    console.warn(`⚠️ [WARN] ${timestamp} - ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
}

function debug(message, data = null) {
  if (shouldLog('debug')) {
    const timestamp = new Date().toISOString();
    console.debug(`[DEBUG] ${timestamp} - ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
}

function success(message, data = null) {
  if (shouldLog('info')) {
    const timestamp = new Date().toISOString();
    console.log(`[SUCCESS] ${timestamp} - ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
}

function taskLog(message, taskId = null, data = null) {
  if (shouldLog('info')) {
    const timestamp = new Date().toISOString();
    const taskInfo = taskId ? `[TASK:${taskId}]` : '[TASK]';
    console.log(`${taskInfo} ${timestamp} - ${message}`, data ? JSON.stringify(data, null, 2) : '');
  }
}

module.exports = {
  info,
  error,
  warn,
  debug,
  success,
  taskLog
};