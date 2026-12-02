const crypto = require('crypto');
const Trip = require('../models/Trip');
const Booking = require('../models/Booking');

const createAtomicBooking = async ({ userId, tripId, numberOfTravellers }) => {
  const qty = Number(numberOfTravellers);
  if (!Number.isInteger(qty) || qty < 1) {
    const err = new Error('Number of travellers must be a positive integer');
    err.statusCode = 400;
    throw err;
  }

  const existingBooking = await Booking.findOne({
    user: userId,
    trip: tripId,
    bookingStatus: 'confirmed',
  });
  if (existingBooking) {
    const err = new Error('You already have an active booking for this trip');
    err.statusCode = 409;
    throw err;
  }

  const trip = await Trip.findById(tripId);
  if (!trip) {
    const err = new Error('Trip not found');
    err.statusCode = 404;
    throw err;
  }

  if (new Date(trip.startDate) <= new Date()) {
    const err = new Error('Cannot book a trip that has already started');
    err.statusCode = 400;
    throw err;
  }

  const isAlreadyJoined = trip.joinedTravellers.some(
    (id) => id.toString() === userId.toString()
  );
  const isCreator = trip.createdBy.toString() === userId.toString();

  if (isCreator) {
    const err = new Error('Trip creators do not need to book their own trip');
    err.statusCode = 400;
    throw err;
  }

  const additionalSeatsNeeded = isAlreadyJoined ? Math.max(0, qty - 1) : qty;

  const updatedTrip = await Trip.findOneAndUpdate(
    {
      _id: tripId,
      startDate: { $gt: new Date() },
      $expr: {
        $lte: [
          {
            $add: [
              1,
              { $size: '$joinedTravellers' },
              '$reservedSeats',
              additionalSeatsNeeded,
            ],
          },
          '$maxTravellers',
        ],
      },
    },
    {
      $inc: { reservedSeats: additionalSeatsNeeded },
      ...(isAlreadyJoined ? {} : { $addToSet: { joinedTravellers: userId } }),
    },
    { new: true }
  ).populate('destination', 'name country images');

  if (!updatedTrip) {
    const err = new Error('Not enough seats remaining for this booking');
    err.statusCode = 409;
    throw err;
  }

  const totalAmount = qty * trip.budgetPerPerson;
  const bookingReference = `TM-${crypto.randomBytes(3).toString('hex').toUpperCase()}-${Date.now().toString().slice(-4)}`;

  try {
    const booking = await Booking.create({
      user: userId,
      trip: tripId,
      numberOfTravellers: qty,
      totalAmount,
      bookingStatus: 'confirmed',
      bookingReference,
    });

    return { booking, updatedTrip, wasNewlyJoined: !isAlreadyJoined };
  } catch (createErr) {
    await Trip.findByIdAndUpdate(tripId, {
      $inc: { reservedSeats: -additionalSeatsNeeded },
      ...(isAlreadyJoined ? {} : { $pull: { joinedTravellers: userId } }),
    });
    throw createErr;
  }
};

const cancelAtomicBooking = async ({ userId, bookingId }) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }

  if (booking.user.toString() !== userId.toString()) {
    const err = new Error('Not authorized to cancel this booking');
    err.statusCode = 403;
    throw err;
  }

  if (booking.bookingStatus === 'cancelled') {
    const err = new Error('Booking is already cancelled');
    err.statusCode = 400;
    throw err;
  }

  booking.bookingStatus = 'cancelled';
  await booking.save();

  const extraSeats = Math.max(0, booking.numberOfTravellers - 1);
  const updatedTrip = await Trip.findByIdAndUpdate(
    booking.trip,
    {
      $pull: { joinedTravellers: userId },
      $inc: { reservedSeats: -extraSeats },
    },
    { new: true }
  );

  if (updatedTrip && updatedTrip.reservedSeats < 0) {
    updatedTrip.reservedSeats = 0;
    await updatedTrip.save();
  }

  return { booking, updatedTrip };
};

module.exports = { createAtomicBooking, cancelAtomicBooking };
