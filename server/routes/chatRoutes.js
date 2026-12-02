const express = require('express');
const router = express.Router();
const { getTripMessages, sendTripMessage } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:tripId', protect, getTripMessages);
router.post('/:tripId/message', protect, sendTripMessage);

module.exports = router;
