const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    trip: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Trip',
      required: true,
    },
    numberOfTravellers: {
      type: Number,
      required: [true, 'Number of travellers is required'],
      min: [1, 'At least 1 traveller is required'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0, 'Total amount cannot be negative'],
    },
    bookingStatus: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
    bookingReference: {
      type: String,
      unique: true,
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'createdDate', updatedAt: 'updatedAt' },
  }
);

bookingSchema.index({ user: 1, trip: 1, bookingStatus: 1 });

module.exports = mongoose.model('Booking', bookingSchema);
