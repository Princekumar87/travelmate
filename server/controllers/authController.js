const User = require('../models/User');
const Trip = require('../models/Trip');
const generateToken = require('../utils/generateToken');

const registerUser = async (req, res, next) => {
  try {
    const { username, email, password, bio, travelInterests, preferredDestinations } = req.body;

    if (!username || !email || !password) {
      res.status(400);
      throw new Error('Username, email, and password are required');
    }

    const existingUser = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (existingUser) {
      res.status(409);
      throw new Error(
        existingUser.email === email.toLowerCase()
          ? 'An account with this email already exists'
          : 'Username is already taken'
      );
    }

    const user = await User.create({
      username,
      email,
      password,
      bio: bio || undefined,
      travelInterests: Array.isArray(travelInterests) ? travelInterests : undefined,
      preferredDestinations: Array.isArray(preferredDestinations) ? preferredDestinations : undefined,
    });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        travelInterests: user.travelInterests,
        preferredDestinations: user.preferredDestinations,
        role: user.role,
        createdDate: user.createdDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        profileImage: user.profileImage,
        bio: user.bio,
        travelInterests: user.travelInterests,
        preferredDestinations: user.preferredDestinations,
        role: user.role,
        createdDate: user.createdDate,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('visitedDestinations', 'name country images');
    const [createdTrips, joinedTrips] = await Promise.all([
      Trip.find({ createdBy: req.user._id })
        .populate('destination', 'name country images')
        .sort({ startDate: 1 }),
      Trip.find({ joinedTravellers: req.user._id })
        .populate('destination', 'name country images')
        .populate('createdBy', 'username profileImage')
        .sort({ startDate: 1 }),
    ]);

    res.json({
      success: true,
      user,
      createdTrips,
      joinedTrips,
    });
  } catch (error) {
    next(error);
  }
};

const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { username, bio, profileImage, travelInterests, preferredDestinations, visitedDestinations } = req.body;

    if (username && username !== user.username) {
      const taken = await User.findOne({ username });
      if (taken) {
        res.status(409);
        throw new Error('Username is already taken');
      }
      user.username = username;
    }

    if (bio !== undefined) user.bio = bio;
    if (req.file) {
      user.profileImage = `/uploads/${req.file.filename}`;
    } else if (profileImage) {
      user.profileImage = profileImage;
    }
    if (travelInterests !== undefined) {
      user.travelInterests = Array.isArray(travelInterests)
        ? travelInterests
        : JSON.parse(travelInterests);
    }
    if (preferredDestinations !== undefined) {
      user.preferredDestinations = Array.isArray(preferredDestinations)
        ? preferredDestinations
        : JSON.parse(preferredDestinations);
    }
    if (visitedDestinations !== undefined) {
      user.visitedDestinations = visitedDestinations;
    }

    const updated = await user.save();
    res.json({ success: true, user: updated });
  } catch (error) {
    next(error);
  }
};

module.exports = { registerUser, loginUser, getUserProfile, updateUserProfile };
