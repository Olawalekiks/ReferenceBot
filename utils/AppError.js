/**
 * Custom error class for handling operational errors (errors we can predict).
 * This allows us to distinguish between our errors and unexpected programming errors.
 */
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);

        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        
        // Mark this as an operational error that we created intentionally.
        this.isOperational = true;

        // Capture the stack trace, excluding this constructor from it.
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;