const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Organization = require('../models/Organization');
const Admin = require('../models/Admin');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token = null;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    throw new AppError('Invalid or expired authentication token.', 401);
  }

  if (decoded.role === 'admin') {
    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      throw new AppError('Admin account not found.', 401);
    }
    req.user = admin;
    return next();
  }

  const organization = await Organization.findById(decoded.id);
  if (!organization) {
    throw new AppError('Organization account not found.', 401);
  }
  if (organization.status !== 'active') {
    throw new AppError(
      'Your organization account is currently deactivated. Contact platform support.',
      403
    );
  }

  req.user = organization;
  next();
});

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    next();
  };
};

const verifyEventOwnership = asyncHandler(async (req, res, next) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid event ID format.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  if (event.organizationId.toString() !== req.user._id.toString()) {
    throw new AppError('Access denied. You do not own this event.', 403);
  }

  req.event = event;
  next();
});

module.exports = {
  protect,
  requireRole,
  verifyEventOwnership,
};
