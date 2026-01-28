/**
 * A wrapper for asynchronous functions to catch errors and pass them to the global error handler.
 * This avoids repeating try/catch blocks in every async controller.
 * @param {Function} fn - The async function to wrap.
 * @returns {Function} A new function that executes the original function and catches any errors.
 */
const catchAsync = fn => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};

module.exports = catchAsync;