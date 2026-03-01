const express = require('express');
const router = express.Router();
const searchController = require('../controllers/search.controller');
const { optionalAuth } = require('../middleware/auth');

// Public routes
router.get('/', optionalAuth, searchController.search);
router.get('/suggestions', searchController.getSuggestions);
router.get('/trending', searchController.getTrendingSearches);
router.get('/filters', searchController.getFilterOptions);

module.exports = router;
