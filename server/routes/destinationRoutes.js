const express = require('express');
const router = express.Router();
const {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
} = require('../controllers/destinationController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/').get(getDestinations).post(protect, adminOnly, createDestination);
router
  .route('/:id')
  .get(getDestinationById)
  .put(protect, adminOnly, updateDestination)
  .delete(protect, adminOnly, deleteDestination);

module.exports = router;
