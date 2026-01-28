const rateLimit = require('express-rate-limit');

/**
 * A global rate limiter to protect against brute-force attacks and API abuse.
 * It limits each IP to a certain number of requests per hour.
 */
const globalLimiter = rateLimit({
    max: 100, // The maximum number of requests an IP can make in the window.
    windowMs: 60 * 60 * 1000, // The time window in milliseconds (1 hour).
    message: {
        status: 'fail',
        message: 'Too many requests from this IP, please try again in an hour!'
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers.
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers (legacy).
});

module.exports = globalLimiter;