const mongoose = require('mongoose');

const itineraryItemSchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    title: { type: String, required: true, trim: true },
    details: { type: String, trim: true },
  },
  { _id: false }
);

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, maxlength: 500 },
  },
  { timestamps: true }
);

const tripSchema = new mongoose.Schema(
  {
    tripTitle: {
      type: String,
      required: [true, 'Trip title is required'],
      trim: true,
      maxlength: [100, 'Trip title cannot exceed 100 characters'],
    },
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: [true, 'Destination is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator: function (val) {
          return val >= this.startDate;
        },
        message: 'End date must be on or after start date',
      },
    },
    budgetPerPerson: {
      type: Number,
      required: [true, 'Budget per person is required'],
      min: [1, 'Budget per person must be at least 1'],
    },
    maxTravellers: {
      type: Number,
      required: [true, 'Maximum travellers count is required'],
      min: [2, 'A group trip must allow at least 2 travellers'],
      max: [50, 'Maximum travellers cannot exceed 50'],
    },
    joinedTravellers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    reservedSeats: {
      type: Number,
      default: 0,
      min: 0,
    },
    description: {
      type: String,
      required: [true, 'Trip description is required'],
    },
    activities: {
      type: [String],
      default: [],
    },
    itinerary: {
      type: [itineraryItemSchema],
      default: [],
    },
    reviews: {
      type: [reviewSchema],
      default: [],
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

tripSchema.virtual('occupiedCount').get(function () {
  const joined = Array.isArray(this.joinedTravellers) ? this.joinedTravellers.length : 0;
  return 1 + joined + (this.reservedSeats || 0);
});

tripSchema.virtual('availableSpots').get(function () {
  return Math.max(0, this.maxTravellers - this.occupiedCount);
});

tripSchema.virtual('averageRating').get(function () {
  if (!this.reviews || this.reviews.length === 0) return 0;
  const sum = this.reviews.reduce((acc, r) => acc + r.rating, 0);
  return Number((sum / this.reviews.length).toFixed(1));
});

module.exports = mongoose.model('Trip', tripSchema);
