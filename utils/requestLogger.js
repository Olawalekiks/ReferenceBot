const logger = require('../utils/logger');

/**
 * Middleware to log details of each incoming HTTP request.
 */
function requestLogger(req, res, next) {
  const start = Date.now();

  // The 'finish' event is emitted when the response has been sent.
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info('HTTP Request', {
      method: req.method,
      path: req.originalUrl, // Use originalUrl to get the full path with query params
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip,
      userAgent: req.get('user-agent')
    });
  });

  // Pass control to the next middleware in the stack.
  next();
}

module.exports = requestLogger;