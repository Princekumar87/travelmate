const Booking = require('../models/Booking');
const Trip = require('../models/Trip');
const { createAtomicBooking, cancelAtomicBooking } = require('../services/bookingService');
const { recordActivity, createNotification } = require('../services/activityService');

const createBooking = async (req, res, next) => {
  try {
    const { tripId, numberOfTravellers } = req.body;
    const { booking, updatedTrip } = await createAtomicBooking({
      userId: req.user._id,
      tripId,
      numberOfTravellers,
    });

    const populatedBooking = await Booking.findById(booking._id).populate({
      path: 'trip',
      populate: { path: 'destination', select: 'name country images' },
    });

    const fullTrip = await Trip.findById(tripId)
      .populate('destination', 'name country images category estimatedBudget')
      .populate('createdBy', 'username profileImage isOnline')
      .populate('joinedTravellers', 'username profileImage isOnline');

    const io = req.app.get('io');
    if (io) {
      io.emit('trip:update', fullTrip);
    }

    await Promise.all([
      recordActivity({
        io,
        actorId: req.user._id,
        type: 'trip_booked',
        message: `${req.user.username} booked ${booking.numberOfTravellers} spot(s) on "${updatedTrip.tripTitle}"`,
        tripId,
        destinationName: updatedTrip.destination?.name,
      }),
      createNotification({
        io,
        userId: req.user._id,
        type: 'booking_confirmed',
        title: 'Booking Confirmed',
        message: `Ref ${booking.bookingReference}: ${booking.numberOfTravellers} traveller(s) confirmed for "${updatedTrip.tripTitle}".`,
        link: '/bookings',
      }),
    ]);

    res.status(201).json({ success: true, booking: populatedBooking });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({
        path: 'trip',
        populate: [
          { path: 'destination', select: 'name country images' },
          { path: 'createdBy', select: 'username profileImage' },
        ],
      })
      .sort({ createdDate: -1 });

    res.json({ success: true, bookings });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const { booking } = await cancelAtomicBooking({
      userId: req.user._id,
      bookingId: req.params.id,
    });

    const fullTrip = await Trip.findById(booking.trip)
      .populate('destination', 'name country images category estimatedBudget')
      .populate('createdBy', 'username profileImage isOnline')
      .populate('joinedTravellers', 'username profileImage isOnline');

    const io = req.app.get('io');
    if (io && fullTrip) {
      io.emit('trip:update', fullTrip);
    }

    res.json({ success: true, booking });
  } catch (error) {
    if (error.statusCode) res.status(error.statusCode);
    next(error);
  }
};

module.exports = { createBooking, getMyBookings, cancelBooking };
