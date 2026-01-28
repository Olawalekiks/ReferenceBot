const express = require('express');
const router = express.Router();
const referenceController = require('../controllers/referenceController');
const { validateIdParam, validateFilters } = require('../validators/referenceValidator');

// --- Route Definitions ---

// Use the specific middleware for validating search filters.
router.get(
    '/search', 
    validateFilters, 
    referenceController.searchReferences
);

// Use the new, dedicated middleware for validating the ID parameter.
router.get(
    '/:id', 
    validateIdParam, 
    referenceController.getReference
);

// For these routes, validation is handled inside the controller.
router.post('/batch', referenceController.getReferences);
router.post('/export', referenceController.exportReferences);

module.exports = router;