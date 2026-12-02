const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

const recordActivity = async ({ io, actorId, type, message, tripId, destinationName }) => {
  const activity = await Activity.create({
    actor: actorId,
    type,
    message,
    trip: tripId,
    destinationName,
  });

  const populated = await activity.populate('actor', 'username profileImage');
  if (io) {
    io.emit('activity:new', populated);
  }
  return populated;
};

const createNotification = async ({ io, userId, type, title, message, link }) => {
  const notification = await Notification.create({
    user: userId,
    type,
    title,
    message,
    link,
  });
  if (io) {
    io.to(`user:${userId.toString()}`).emit('notification:new', notification);
  }
  return notification;
};

module.exports = { recordActivity, createNotification };
