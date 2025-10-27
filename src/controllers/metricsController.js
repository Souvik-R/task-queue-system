const taskService = require('../services/taskService');

async function getMetrics(req, res) {
  try {
    const metrics = taskService.getSystemMetrics();
    
    res.json({
      success: true,
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error retrieving metrics'
    });
  }
}

module.exports = {
  getMetrics
};