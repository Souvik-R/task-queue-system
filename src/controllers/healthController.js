const taskService = require('../services/taskService');

async function getHealth(req, res) {
  try {
    const healthStatus = taskService.getHealthStatus();
    
    res.json({
      success: true,
      data: healthStatus
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Service unhealthy'
    });
  }
}

module.exports = {
  getHealth
};