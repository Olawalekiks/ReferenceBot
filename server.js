require('dotenv').config();
const { createApp } = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        logger.info('Starting Reference Bot API Server...');

        const app = await createApp();

        const server = app.listen(PORT, () => {
            logger.info(`🚀 Server running on port ${PORT}`);
            logger.info(`📊 API: http://localhost:${PORT}/api`);
            // logger.info(`🌐 Web UI: http://localhost:${PORT}`);
            // logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
        });

        // Graceful shutdown
        const shutdown = (signal) => {
            // FIXED: Added backticks here
            logger.info(`${signal} received, shutting down gracefully...`);

            server.close(() => {
                logger.info('Server shut down successfully');
                process.exit(0);
            });

            // Force shutdown after 10 seconds
            setTimeout(() => {
                logger.error('Forced shutdown after timeout');
                process.exit(1);
            }, 10000);
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

    } catch (error) {
        logger.error('Failed to start server', {
            error: error.message,
            stack: error.stack
        });
        process.exit(1);
    }
}

startServer();