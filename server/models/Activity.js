const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['trip_created', 'trip_joined', 'trip_left', 'trip_booked'],
      required: true,
    },
    message: { type: String, required: true },
    trip: { type: mongoose.Schema.Types.ObjectId, ref: 'Trip' },
    destinationName: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Activity', activitySchema);
