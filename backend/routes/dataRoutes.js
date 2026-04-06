const express = require('express');
const router = express.Router();
const { storeData, getRecentData, getLogs } = require('../controllers/dataController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, storeData);
router.get('/', protect, getRecentData);
router.get('/logs', protect, getLogs);

module.exports = router;
