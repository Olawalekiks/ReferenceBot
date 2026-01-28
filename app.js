const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { xss } = require('express-xss-sanitizer');
const hpp = require('hpp');
const cors = require('cors'); // Import cors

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
    // 1. Request Logger (first to log all requests)
    app.use(requestLogger);

    // 2. Set Security HTTP Headers
    app.use(helmet());

    // 3. CORS Configuration
    const corsOptions = {
        origin: process.env.FRONTEND_URL || 'http://localhost:3000', // Allow requests from your frontend URL
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true, // Allow cookies to be sent
        optionsSuccessStatus: 204
    };
    app.use(cors(corsOptions));

    // 4. Body Parsers (read data from body into req.body)
    app.use(express.json({ limit: '10kb' }));
    app.use(express.urlencoded({ extended: true, limit: '10kb' }));
    
    // 5. Data Sanitization against XSS (after body parsers)
    app.use(xss());

    // 6. Prevent Parameter Pollution (after XSS, before routes)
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

    // 7. Serve static files
    app.use(express.static(path.join(__dirname, 'public')));

    // --- Database Connection Test ---
    try {
        await testConnection();
        logger.info('✅ Database connection successful!');
    } catch (err) {
        logger.error('❌ Database connection failed! Application cannot start.', err);
        throw err;
    }

    // --- API Routes ---
    // Apply the rate limiter to all API routes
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