const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { search } = require('../controllers/searchController');
const router = express.Router();

router.get('/', authMiddleware, search);

module.exports = router;
