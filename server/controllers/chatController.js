const Trip = require('../models/Trip');
const ChatMessage = require('../models/ChatMessage');

const ensureTripAuthorized = async (tripId, userId) => {
  const trip = await Trip.findById(tripId)
    .populate('destination', 'name country images')
    .populate('createdBy', 'username profileImage isOnline')
    .populate('joinedTravellers', 'username profileImage isOnline');

  if (!trip) {
    const err = new Error('Trip not found');
    err.statusCode = 404;
    throw err;
  }

  const isCreator = trip.createdBy._id.toString() === userId.toString();
  const isJoined = trip.joinedTravellers.some((u) => u._id.toString() === userId.toString());

  if (!isCreator && !isJoined) {
    const err = new Error('Access denied: Join this trip to view or send chat messages');
    err.statusCode = 403;
    throw err;
  }

  return trip;
};

const getTripMessages = async (req, res, next) => {
  try {
    const trip = await ensureTripAuthorized(req.params.tripId, req.user._id);
    const messages = await ChatMessage.find({ tripId: req.params.tripId })
      .populate('senderId', 'username profileImage')
      .sort({ createdDate: 1 })
      .limit(200);

    res.json({ success: true, trip, messages });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

const sendTripMessage = async (req, res, next) => {
  try {
    await ensureTripAuthorized(req.params.tripId, req.user._id);
    const { message } = req.body;

    if (!message || !message.trim()) {
      res.status(400);
      throw new Error('Message text is required');
    }

    const saved = await ChatMessage.create({
      tripId: req.params.tripId,
      senderId: req.user._id,
      message: message.trim(),
    });

    const populated = await saved.populate('senderId', 'username profileImage');
    const io = req.app.get('io');
    if (io) {
      io.to(`trip:${req.params.tripId}`).emit('chat:receive', populated);
    }

    res.status(201).json({ success: true, message: populated });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = { getTripMessages, sendTripMessage };
