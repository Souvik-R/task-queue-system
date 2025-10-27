const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const taskRoutes = require('./routes/tasks');
const healthRoutes = require('./routes/health');
const metricsRoutes = require('./routes/metrics');

const rateLimiterMiddleware = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const constants = require('./config/constants');
const logger = require('./utils/logger');

const app = express();

app.use(helmet());
app.use(cors());
app.use('/api/', rateLimiterMiddleware.apiLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('User-Agent')
  });
  next();
});

app.use('/api/tasks', taskRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/metrics', metricsRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'Task Queue System API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      tasks: '/api/tasks',
      health: '/api/health',
      metrics: '/api/metrics'
    }
  });
});

app.use(errorHandler.notFound);
app.use(errorHandler.errorHandler);

const PORT = constants.API_CONFIG.PORT;

const server = app.listen(PORT, () => {
  logger.info(`Task Queue System started successfully`, {
    port: PORT,
    environment: process.env.NODE_ENV || 'development',
    pid: process.pid
  });
  
  console.log(`Task Queue System running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Metrics: http://localhost:${PORT}/api/metrics`);
  console.log(`API Documentation: http://localhost:${PORT}/`);
});

function shutdown(signal) {
  return async () => {
    logger.info(`Received ${signal}, starting graceful shutdown...`);
    
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
    
    setTimeout(() => {
      logger.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };
}

process.on('SIGTERM', shutdown('SIGTERM'));
process.on('SIGINT', shutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection', { reason, promise });
  process.exit(1);
});

module.exports = server;