const transactionRepository = require('../repositories/transactionRepository');
const exportService = require('../services/exportService');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');
const { validate, schemas } = require('../validators/referenceValidator');

/**
 * Handles batch retrieval of references by an array of IDs.
 * This controller handles both string and array inputs for flexibility.
 */
const getReferences = catchAsync(async (req, res, next) => {
    const { referenceIds } = req.body;
    if (!referenceIds) {
        return next(new AppError('The "referenceIds" field is required.', 400));
    }

    let idsArray;
    // If it's a string, split and validate.
    if (typeof referenceIds === 'string') {
        const { error, value } = schemas.referenceIdsString.validate(referenceIds);
        if (error) return next(new AppError(error.message, 400));
        idsArray = value.split(/[\n,]+/).map(id => id.trim()).filter(id => id);
    } 
    // If it's an array, validate it directly.
    else if (Array.isArray(referenceIds)) {
        const { error, value } = schemas.referenceIdsArray.validate(referenceIds);
        if (error) return next(new AppError(error.message, 400));
        idsArray = value;
    } 
    // Otherwise, it's an invalid type.
    else {
        return next(new AppError('The "referenceIds" field must be a comma-separated string or an array.', 400));
    }

    const rows = await transactionRepository.findByIds(idsArray);
    res.status(200).json(rows);
});

/**
 * Handles searching for references with filters.
 * Validation is now handled by middleware in the router.
 */
const searchReferences = catchAsync(async (req, res, next) => {
    // req.query is already validated and sanitized by the middleware.
    const results = await transactionRepository.findWithFilters(req.query);
    res.status(200).json(results);
});

/**
 * Handles retrieving a single reference by its ID.
 * Validation is now handled by middleware in the router.
 */
const getReference = catchAsync(async (req, res, next) => {
    // req.params.id is already validated.
    const { id } = req.params;
    const reference = await transactionRepository.findById(id);

    if (!reference) {
        return next(new AppError('No reference found with that ID.', 404));
    }

    res.status(200).json(reference);
});

/**
 * Handles exporting references to Excel or CSV.
 */
const exportReferences = catchAsync(async (req, res, next) => {
    // 1. Validate format
    const { error: formatError, value: format } = schemas.exportFormat.validate(req.body.format);
    if (formatError) return next(new AppError(formatError.message, 400));

    // 2. Validate IDs
    const { error: idsError, value: ids } = schemas.referenceIdsArray.validate(req.body.ids);
    if (idsError) return next(new AppError(idsError.message, 400));

    // 3. Fetch and generate
    const transactions = await transactionRepository.findByIds(ids);
    if (transactions.length === 0) {
        return next(new AppError('No matching transactions found to export.', 404));
    }

    if (format === 'excel') {
        const buffer = await exportService.generateExcel(transactions);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename="references_${Date.now()}.xlsx"`);
        res.send(buffer);
    } else { // format is 'csv'
        const csvString = exportService.generateCsv(transactions);
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="references_${Date.now()}.csv"`);
        res.send(csvString);
    }
});

module.exports = {
    getReferences,
    searchReferences,
    getReference,
    exportReferences
};