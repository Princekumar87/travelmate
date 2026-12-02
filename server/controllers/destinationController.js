const Destination = require('../models/Destination');
const Trip = require('../models/Trip');
const { getDestinationWeather } = require('../services/weatherService');

const getDestinations = async (req, res, next) => {
  try {
    const { search, category, maxBudget, page = 1, limit = 9 } = req.query;
    const query = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { country: regex }, { description: regex }];
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (maxBudget && !Number.isNaN(Number(maxBudget))) {
      query.estimatedBudget = { $lte: Number(maxBudget) };
    }

    const pageNum = Math.max(1, Number(page));
    const limitNum = Math.min(50, Math.max(1, Number(limit)));
    const skip = (pageNum - 1) * limitNum;

    const [destinations, total] = await Promise.all([
      Destination.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
      Destination.countDocuments(query),
    ]);

    res.json({
      success: true,
      destinations,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getDestinationById = async (req, res, next) => {
  try {
    const destination = await Destination.findById(req.params.id);
    if (!destination) {
      res.status(404);
      throw new Error('Destination not found');
    }

    const [relatedTrips, weather] = await Promise.all([
      Trip.find({ destination: destination._id, startDate: { $gte: new Date() } })
        .populate('createdBy', 'username profileImage isOnline')
        .populate('destination', 'name country images')
        .sort({ startDate: 1 }),
      getDestinationWeather(destination.coordinates.lat, destination.coordinates.lng),
    ]);

    res.json({
      success: true,
      destination,
      relatedTrips,
      weather,
    });
  } catch (error) {
    next(error);
  }
};

const createDestination = async (req, res, next) => {
  try {
    const destination = await Destination.create(req.body);
    res.status(201).json({ success: true, destination });
  } catch (error) {
    next(error);
  }
};

const updateDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!destination) {
      res.status(404);
      throw new Error('Destination not found');
    }
    res.json({ success: true, destination });
  } catch (error) {
    next(error);
  }
};

const deleteDestination = async (req, res, next) => {
  try {
    const destination = await Destination.findByIdAndDelete(req.params.id);
    if (!destination) {
      res.status(404);
      throw new Error('Destination not found');
    }
    res.json({ success: true, message: 'Destination deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDestinations,
  getDestinationById,
  createDestination,
  updateDestination,
  deleteDestination,
};
