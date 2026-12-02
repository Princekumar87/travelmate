const User = require('../models/User');
const Destination = require('../models/Destination');
const Trip = require('../models/Trip');
const Booking = require('../models/Booking');

const getAdminStats = async (req, res, next) => {
  try {
    const [usersCount, destinationsCount, tripsCount, bookings] = await Promise.all([
      User.countDocuments(),
      Destination.countDocuments(),
      Trip.countDocuments(),
      Booking.find({ bookingStatus: 'confirmed' }),
    ]);

    const totalRevenue = bookings.reduce((sum, b) => sum + b.totalAmount, 0);

    res.json({
      success: true,
      stats: {
        usersCount,
        destinationsCount,
        tripsCount,
        confirmedBookingsCount: bookings.length,
        totalRevenue,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAdminStats };
