const taskModel = require('../models/Task');
const taskService = require('../services/taskService');
const logger = require('../utils/logger');

async function createTask(req, res) {
  try {
    const task = taskService.createTask(req.body);
    
    res.status(201).json({
      success: true,
      data: {
        id: task.id,
        status: task.status,
        type: task.type,
        priority: task.priority,
        createdAt: task.createdAt
      }
    });
  } catch (error) {
    logger.error('Error creating task', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

async function getTask(req, res) {
  try {
    const task = taskService.getTask(req.params.id);
    
    res.json({
      success: true,
      data: taskModel.taskToJSON(task)
    });
  } catch (error) {
    logger.error(`Error getting task: ${req.params.id}`, error);
    res.status(404).json({
      success: false,
      error: error.message
    });
  }
}

async function getTasks(req, res) {
  try {
    const { status, type, priority, page = 1, limit = 10 } = req.query;
    
    const filters = {};
    if (status) filters.status = status;
    if (type) filters.type = type;
    if (priority) filters.priority = priority;
    
    const result = taskService.getTasksPaginated(filters, parseInt(page), parseInt(limit));
    
    res.json({
      success: true,
      data: result.data.map(task => taskModel.taskToJSON(task)),
      pagination: result.pagination
    });
  } catch (error) {
    logger.error('Error getting tasks', error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

async function cancelTask(req, res) {
  try {
    const task = taskService.cancelTask(req.params.id);
    
    res.json({
      success: true,
      data: {
        id: task.id,
        status: task.status,
        message: 'Task cancelled successfully'
      }
    });
  } catch (error) {
    logger.error(`Error cancelling task: ${req.params.id}`, error);
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
}

module.exports = {
  createTask,
  getTask,
  getTasks,
  cancelTask
};