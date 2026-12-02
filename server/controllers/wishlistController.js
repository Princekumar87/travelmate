const Wishlist = require('../models/Wishlist');

const getWishlist = async (req, res, next) => {
  try {
    const items = await Wishlist.find({ userId: req.user._id })
      .populate('destinationId')
      .sort({ createdAt: -1 });
    res.json({ success: true, wishlist: items });
  } catch (error) {
    next(error);
  }
};

const toggleWishlist = async (req, res, next) => {
  try {
    const { destinationId } = req.params;
    const existing = await Wishlist.findOne({ userId: req.user._id, destinationId });

    if (existing) {
      await existing.deleteOne();
      return res.json({ success: true, wishlisted: false, destinationId });
    }

    await Wishlist.create({ userId: req.user._id, destinationId });
    res.status(201).json({ success: true, wishlisted: true, destinationId });
  } catch (error) {
    next(error);
  }
};

module.exports = { getWishlist, toggleWishlist };
