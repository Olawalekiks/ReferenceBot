const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { xss } = require('express-xss-sanitizer');
const hpp = require('hpp');
const cors = require('cors');

const logger = require('./utils/logger');
const requestLogger = require('./utils/requestLogger');
const globalLimiter = require('./utils/rateLimiter');
const { testConnection } = require('./config/database');
const referenceRoutes = require('./route/referenceRoutes');
const AppError = require('./utils/AppError');
const globalErrorHandler = require('./controllers/errorController');

async function createApp() {
    const app = express();
    
    // --- Global Middleware ---
    app.use(requestLogger);
    app.use(helmet());

    const corsOptions = {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
        optionsSuccessStatus: 204
    };
    app.use(cors(corsOptions));

    app.use(express.json({ limit: '10kb' }));
    app.use(express.urlencoded({ extended: true, limit: '10kb' }));
    
    app.use(xss());

    app.use(hpp({
        whitelist: [
            'responseCode',
            'providerName',
            'search',
            'dateFrom',
            'dateTo',
            'page',
            'limit',
            'sortBy',
            'order'
        ]
    }));

    app.use(express.static(path.join(__dirname, 'public')));

    // --- Database Connection Test ---
    try {
        await testConnection();
        logger.info('✅ Database connection successful!');
    } catch (err) {
        logger.error('❌ Database connection failed! Application cannot start.', err);
        throw err;
    }

    // --- Health Check Endpoint ---
    app.get('/health', (req, res) => {
        res.status(200).json({
            status: 'ok',
            message: 'Application is running',
            timestamp: new Date().toISOString()
        });
    });

    // --- API Routes ---
    app.use('/api', globalLimiter);
    app.use('/api/references', referenceRoutes);

    // --- Unhandled Route Handler ---
    app.all('*', (req, res, next) => {
        next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
    });

    // --- Global Error Handling Middleware ---
    app.use(globalErrorHandler);

    return app;
}

module.exports = { createApp };