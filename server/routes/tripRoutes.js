const express = require('express');
const router = express.Router();
const {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  joinTrip,
  leaveTrip,
  addTripReview,
} = require('../controllers/tripController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(getTrips).post(protect, createTrip);
router.route('/:id').get(getTripById).put(protect, updateTrip).delete(protect, deleteTrip);
router.post('/:id/join', protect, joinTrip);
router.post('/:id/leave', protect, leaveTrip);
router.post('/:id/reviews', protect, addTripReview);

module.exports = router;
