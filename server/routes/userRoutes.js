const express = require('express');
const router = express.Router();
const {
  getTravelBuddies,
  getRecentActivities,
  getNotifications,
  markNotificationsRead,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/buddies', protect, getTravelBuddies);
router.get('/activities', getRecentActivities);
router.get('/notifications', protect, getNotifications);
router.patch('/notifications/read', protect, markNotificationsRead);

module.exports = router;
