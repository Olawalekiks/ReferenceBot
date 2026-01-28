const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

// Sends detailed error information in the development environment.
const sendErrorDev = (err, res) => {
    res.status(err.statusCode).json({
        status: err.status,
        error: err,
        message: err.message,
        stack: err.stack,
    });
};

// Sends user-friendly, generic errors in the production environment.
const sendErrorProd = (err, res) => {
    // A) For operational, trusted errors, send a clear message to the client.
    if (err.isOperational) {
        return res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
        });
    }
    
    // B) For programming or other unknown errors, don't leak details.
    // 1) Log the error for developers.
    logger.error('UNHANDLED_ERROR', err);
    // 2) Send a generic message to the client.
    return res.status(500).json({
        status: 'error',
        message: 'Something went very wrong!',
    });
};

// The main global error handling middleware.
module.exports = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    if (process.env.NODE_ENV === 'development') {
        sendErrorDev(err, res);
    } else if (process.env.NODE_ENV === 'production') {
        // In production, we create a copy to avoid modifying the original error object.
        let error = { ...err, message: err.message };

        // You can add handlers for specific error names here if needed in the future.
        // For example: if (error.name === 'CastError') error = handleCastErrorDB(error);
        
        sendErrorProd(error, res);
    }
};