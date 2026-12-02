const User = require('../models/User');
const Trip = require('../models/Trip');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

const getTravelBuddies = async (req, res, next) => {
  try {
    const { search, interest } = req.query;
    const query = { _id: { $ne: req.user._id } };

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [
        { username: regex },
        { bio: regex },
        { preferredDestinations: regex },
      ];
    }

    if (interest && interest !== 'All') {
      query.travelInterests = interest;
    }

    const users = await User.find(query)
      .select('username profileImage bio travelInterests preferredDestinations isOnline lastSeen createdDate')
      .sort({ isOnline: -1, createdDate: -1 })
      .limit(30);

    const userIds = users.map((u) => u._id);
    const upcomingTrips = await Trip.find({
      createdBy: { $in: userIds },
      startDate: { $gte: new Date() },
    })
      .populate('destination', 'name country images')
      .select('tripTitle destination startDate endDate budgetPerPerson maxTravellers joinedTravellers reservedSeats createdBy');

    const tripsByUser = {};
    upcomingTrips.forEach((trip) => {
      const key = trip.createdBy.toString();
      if (!tripsByUser[key]) tripsByUser[key] = [];
      tripsByUser[key].push(trip);
    });

    const buddies = users.map((u) => ({
      ...u.toObject(),
      upcomingTrips: tripsByUser[u._id.toString()] || [],
    }));

    res.json({ success: true, buddies });
  } catch (error) {
    next(error);
  }
};

const getRecentActivities = async (req, res, next) => {
  try {
    const activities = await Activity.find()
      .populate('actor', 'username profileImage')
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, activities });
  } catch (error) {
    next(error);
  }
};

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(25);
    res.json({ success: true, notifications });
  } catch (error) {
    next(error);
  }
};

const markNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTravelBuddies,
  getRecentActivities,
  getNotifications,
  markNotificationsRead,
};
