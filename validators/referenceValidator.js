const Joi = require('joi');
const AppError = require('../utils/AppError');

// --- Schema Definitions ---

const referenceIdSchema = Joi.string().trim().min(1).max(100).required();

const filtersSchema = Joi.object({
  responseCode: Joi.string().trim(),
  providerName: Joi.string().trim(),
  search: Joi.string().trim().min(2),
  dateFrom: Joi.date().iso(),
  dateTo: Joi.date().iso().min(Joi.ref('dateFrom')),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(1000).default(20),
  sortBy: Joi.string().valid('creationTime', 'amount', 'responseCode').default('creationTime'),
  order: Joi.string().valid('ASC', 'DESC').default('DESC')
}).with('dateTo', 'dateFrom');

// --- Specific Middleware Functions ---

/**
 * A dedicated middleware to validate the ':id' parameter in a URL.
 */
const validateIdParam = (req, res, next) => {
    const schema = Joi.object({
        id: referenceIdSchema
    });

    const { error } = schema.validate(req.params);

    if (error) {
        const errorMessage = error.details.map(detail => detail.message).join('; ');
        return next(new AppError(errorMessage, 400));
    }

    next();
};


// --- Controller-level Validation Schemas (for body, etc.) ---
const referenceIdsArraySchema = Joi.array().items(referenceIdSchema).min(1).max(200).required();
const referenceIdsStringSchema = Joi.string().trim().min(1);
const exportFormatSchema = Joi.string().valid('excel', 'csv').insensitive().required();


module.exports = {
    // Middleware
    validateIdParam,
    validateFilters: (req, res, next) => { // Exporting a specific middleware for filters too
        const { error, value } = filtersSchema.validate(req.query, { abortEarly: false, stripUnknown: true });
        if (error) {
            const errorMessage = error.details.map(detail => detail.message).join('; ');
            return next(new AppError(errorMessage, 400));
        }
        req.query = value; // Overwrite with validated value
        next();
    },

    // Schemas for use inside controllers
    schemas: {
        referenceIdsArray: referenceIdsArraySchema,
        referenceIdsString: referenceIdsStringSchema,
        exportFormat: exportFormatSchema
    }
};