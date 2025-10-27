require('dotenv').config();

module.exports = {
  TASK_TYPES: {
    EMAIL: 'email',
    SMS: 'sms',
    WEBHOOK: 'webhook'
  },
  
  TASK_PRIORITIES: {
    HIGH: 'high',
    MEDIUM: 'medium',
    LOW: 'low'
  },
  
  TASK_STATUS: {
    PENDING: 'pending',
    PROCESSING: 'processing',
    COMPLETED: 'completed',
    FAILED: 'failed',
    CANCELLED: 'cancelled'
  },
  
  RATE_LIMITS: {
    email: { 
      limit: parseInt(process.env.EMAIL_RATE_LIMIT) || 10, 
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000 
    },
    sms: { 
      limit: parseInt(process.env.SMS_RATE_LIMIT) || 20, 
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000 
    },
    webhook: { 
      limit: parseInt(process.env.WEBHOOK_RATE_LIMIT) || 15, 
      windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 60000 
    }
  },
  
  PROCESSING_DELAYS: {
    email: { min: 2000, max: 4000 },
    sms: { min: 1000, max: 2000 },
    webhook: { min: 3000, max: 5000 }
  },
  
  QUEUE_CONFIG: {
    MAX_CONCURRENT_TASKS: parseInt(process.env.MAX_CONCURRENT_TASKS) || 5,
    MAX_RETRY_ATTEMPTS: parseInt(process.env.MAX_RETRY_ATTEMPTS) || 3,
    PROCESSOR_INTERVAL: parseInt(process.env.PROCESSOR_INTERVAL) || 100
  },
  
  API_CONFIG: {
    PORT: process.env.PORT || 3000,
    MAX_REQUESTS_PER_MINUTE: parseInt(process.env.MAX_REQUESTS_PER_MINUTE) || 100
  },

  LOG_CONFIG: {
    LEVEL: process.env.LOG_LEVEL || 'info'
  }
};