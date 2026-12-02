const Trip = require('../models/Trip');
const Destination = require('../models/Destination');
const { recordActivity, createNotification } = require('../services/activityService');

const populateTripQuery = (query) =>
  query
    .populate('destination', 'name country images category estimatedBudget coordinates')
    .populate('createdBy', 'username email profileImage bio travelInterests isOnline')
    .populate('joinedTravellers', 'username profileImage bio isOnline')
    .populate('reviews.user', 'username profileImage');

const createTrip = async (req, res, next) => {
  try {
    const {
      tripTitle,
      destination,
      startDate,
      endDate,
      budgetPerPerson,
      maxTravellers,
      description,
      activities,
      itinerary,
    } = req.body;

    if (new Date(startDate) <= new Date()) {
      res.status(400);
      throw new Error('Start date must be in the future');
    }

    const destDoc = await Destination.findById(destination);
    if (!destDoc) {
      res.status(404);
      throw new Error('Selected destination does not exist');
    }

    const trip = await Trip.create({
      tripTitle,
      destination,
      createdBy: req.user._id,
      startDate,
      endDate,
      budgetPerPerson,
      maxTravellers,
      description,
      activities: Array.isArray(activities) ? activities : [],
      itinerary: Array.isArray(itinerary) ? itinerary : [],
    });

    const populatedTrip = await populateTripQuery(Trip.findById(trip._id));

    const io = req.app.get('io');
    if (io) {
      io.emit('trip:new', populatedTrip);
    }

    await recordActivity({
      io,
      actorId: req.user._id,
      type: 'trip_created',
      message: `${req.user.username} created a new trip to ${destDoc.name}: "${tripTitle}"`,
      tripId: trip._id,
      destinationName: destDoc.name,
    });

    res.status(201).json({ success: true, trip: populatedTrip });
  } catch (error) {
    next(error);
  }
};

const getTrips = async (req, res, next) => {
  try {
    const { search, destination, startDate, maxBudget, availableOnly } = req.query;
    const query = {};

    if (destination) {
      query.destination = destination;
    }

    if (startDate) {
      query.startDate = { $gte: new Date(startDate) };
    }

    if (maxBudget && !Number.isNaN(Number(maxBudget))) {
      query.budgetPerPerson = { $lte: Number(maxBudget) };
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      const matchingDestinations = await Destination.find({
        $or: [{ name: regex }, { country: regex }],
      }).select('_id');
      const destIds = matchingDestinations.map((d) => d._id);

      query.$or = [
        { tripTitle: regex },
        { description: regex },
        { destination: { $in: destIds } },
      ];
    }

    let trips = await populateTripQuery(Trip.find(query).sort({ startDate: 1 }));

    if (availableOnly === 'true') {
      trips = trips.filter((t) => t.availableSpots > 0 && new Date(t.startDate) > new Date());
    }

    res.json({ success: true, trips });
  } catch (error) {
    next(error);
  }
};

const getTripById = async (req, res, next) => {
  try {
    const trip = await populateTripQuery(Trip.findById(req.params.id));
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }
    res.json({ success: true, trip });
  } catch (error) {
    next(error);
  }
};

const updateTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    if (trip.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Only the trip creator can edit this trip');
    }

    const allowedFields = [
      'tripTitle',
      'destination',
      'startDate',
      'endDate',
      'budgetPerPerson',
      'maxTravellers',
      'description',
      'activities',
      'itinerary',
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        trip[field] = req.body[field];
      }
    });

    if (trip.maxTravellers < trip.occupiedCount) {
      res.status(400);
      throw new Error(`Maximum travellers cannot be less than currently occupied seats (${trip.occupiedCount})`);
    }

    await trip.save();
    const updatedTrip = await populateTripQuery(Trip.findById(trip._id));

    const io = req.app.get('io');
    if (io) {
      io.emit('trip:update', updatedTrip);
    }

    res.json({ success: true, trip: updatedTrip });
  } catch (error) {
    next(error);
  }
};

const deleteTrip = async (req, res, next) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    if (trip.createdBy.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Only the trip creator can delete this trip');
    }

    await trip.deleteOne();
    const io = req.app.get('io');
    if (io) {
      io.emit('trip:update', { _id: req.params.id, deleted: true });
    }

    res.json({ success: true, message: 'Trip deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const joinTrip = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const trip = await Trip.findById(req.params.id).populate('destination', 'name');
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    if (trip.createdBy.toString() === userId.toString()) {
      res.status(400);
      throw new Error('You cannot join your own trip');
    }

    if (trip.joinedTravellers.some((id) => id.toString() === userId.toString())) {
      res.status(400);
      throw new Error('You have already joined this trip');
    }

    if (new Date(trip.startDate) <= new Date()) {
      res.status(400);
      throw new Error('You cannot join a trip that has already started');
    }

    const updated = await Trip.findOneAndUpdate(
      {
        _id: req.params.id,
        createdBy: { $ne: userId },
        joinedTravellers: { $ne: userId },
        startDate: { $gt: new Date() },
        $expr: {
          $lt: [
            { $add: [1, { $size: '$joinedTravellers' }, '$reservedSeats'] },
            '$maxTravellers',
          ],
        },
      },
      { $addToSet: { joinedTravellers: userId } },
      { new: true }
    );

    if (!updated) {
      res.status(409);
      throw new Error('Trip is already at maximum capacity');
    }

    const populatedTrip = await populateTripQuery(Trip.findById(updated._id));
    const io = req.app.get('io');

    if (io) {
      io.emit('trip:update', populatedTrip);
    }

    await Promise.all([
      recordActivity({
        io,
        actorId: userId,
        type: 'trip_joined',
        message: `${req.user.username} joined ${trip.destination?.name || 'a'} trip "${trip.tripTitle}"`,
        tripId: trip._id,
        destinationName: trip.destination?.name,
      }),
      createNotification({
        io,
        userId: trip.createdBy,
        type: 'trip_join',
        title: 'New Travel Buddy Joined!',
        message: `${req.user.username} joined your trip "${trip.tripTitle}"`,
        link: `/trips/${trip._id}`,
      }),
    ]);

    res.json({ success: true, trip: populatedTrip });
  } catch (error) {
    next(error);
  }
};

const leaveTrip = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const trip = await Trip.findById(req.params.id).populate('destination', 'name');
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    if (!trip.joinedTravellers.some((id) => id.toString() === userId.toString())) {
      res.status(400);
      throw new Error('You are not a member of this trip');
    }

    await Trip.findByIdAndUpdate(req.params.id, {
      $pull: { joinedTravellers: userId },
    });

    const populatedTrip = await populateTripQuery(Trip.findById(req.params.id));
    const io = req.app.get('io');

    if (io) {
      io.emit('trip:update', populatedTrip);
    }

    await recordActivity({
      io,
      actorId: userId,
      type: 'trip_left',
      message: `${req.user.username} left the trip "${trip.tripTitle}"`,
      tripId: trip._id,
      destinationName: trip.destination?.name,
    });

    res.json({ success: true, trip: populatedTrip });
  } catch (error) {
    next(error);
  }
};

const addTripReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      res.status(404);
      throw new Error('Trip not found');
    }

    const alreadyReviewed = trip.reviews.some(
      (r) => r.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this trip');
    }

    trip.reviews.push({
      user: req.user._id,
      rating: Number(rating),
      comment,
    });

    await trip.save();
    const populatedTrip = await populateTripQuery(Trip.findById(trip._id));
    res.status(201).json({ success: true, trip: populatedTrip });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTrip,
  getTrips,
  getTripById,
  updateTrip,
  deleteTrip,
  joinTrip,
  leaveTrip,
  addTripReview,
};
