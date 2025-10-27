const rateLimit = require('express-rate-limit');
const constants = require('../config/constants');

const apiLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: constants.API_CONFIG.MAX_REQUESTS_PER_MINUTE,
  message: {
    success: false,
    error: 'Too many requests from this IP, please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

module.exports = {
  apiLimiter
};