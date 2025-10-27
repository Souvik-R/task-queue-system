const constants = require('../config/constants');
const logger = require('../utils/logger');

function createRateLimiter() {
  const counters = new Map();
  const resetTimes = new Map();

  return {
    checkLimit(taskType) {
      const limitConfig = constants.RATE_LIMITS[taskType];
      if (!limitConfig) {
        logger.warn(`No rate limit configuration found for task type: ${taskType}`);
        return true;
      }

      const now = Date.now();
      const key = taskType;
      
      if (!counters.has(key) || 
          (resetTimes.has(key) && now > resetTimes.get(key))) {
        counters.set(key, 0);
        resetTimes.set(key, now + limitConfig.windowMs);
        logger.debug(`Rate limit counter reset for ${taskType}`);
      }
      
      const currentCount = counters.get(key);
      
      if (currentCount >= limitConfig.limit) {
        logger.warn(`Rate limit exceeded for ${taskType}`, {
          current: currentCount,
          limit: limitConfig.limit
        });
        return false;
      }
      
      counters.set(key, currentCount + 1);
      logger.debug(`Rate limit incremented for ${taskType}`, {
        current: currentCount + 1,
        limit: limitConfig.limit
      });
      
      return true;
    },

    getRateLimitStatus() {
      const status = {};
      const now = Date.now();
      
      for (const [type, limitConfig] of Object.entries(constants.RATE_LIMITS)) {
        const key = type;
        const currentCount = counters.get(key) || 0;
        const resetTime = resetTimes.get(key) || now;
        const remaining = Math.max(0, limitConfig.limit - currentCount);
        const resetIn = Math.max(0, resetTime - now);
        
        status[type] = {
          limit: limitConfig.limit,
          remaining,
          resetIn,
          current: currentCount,
          resetTime: new Date(resetTime).toISOString()
        };
      }
      
      return status;
    }
  };
}

module.exports = {
  createRateLimiter
};