const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Destination name is required'],
      trim: true,
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    images: {
      type: [String],
      validate: [(arr) => arr.length > 0, 'At least one destination image is required'],
    },
    category: {
      type: String,
      required: true,
      enum: ['Mountains', 'Beaches', 'Heritage', 'Adventure', 'City', 'Nature', 'Island', 'Culture'],
    },
    estimatedBudget: {
      type: Number,
      required: [true, 'Estimated budget is required'],
      min: [0, 'Budget cannot be negative'],
    },
    bestTimeToVisit: {
      type: String,
      required: [true, 'Best time to visit is required'],
    },
    popularAttractions: {
      type: [String],
      default: [],
    },
    coordinates: {
      lat: { type: Number, default: 26.9124 },
      lng: { type: Number, default: 75.7873 },
    },
  },
  { timestamps: true }
);

destinationSchema.index({ name: 'text', country: 'text', description: 'text' });

module.exports = mongoose.model('Destination', destinationSchema);
