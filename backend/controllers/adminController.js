const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const Organization = require('../models/Organization');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!admin || !(await admin.comparePassword(password))) {
    throw new AppError('Invalid admin credentials.', 401);
  }

  const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

  res.status(200).json({
    success: true,
    message: 'Admin login successful.',
    token,
    user: {
      _id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
});

exports.getPlatformStats = asyncHandler(async (req, res) => {
  const [
    totalOrganizations,
    activeOrganizations,
    totalEvents,
    publishedEvents,
    totalRegistrations,
  ] = await Promise.all([
    Organization.countDocuments(),
    Organization.countDocuments({ status: 'active' }),
    Event.countDocuments(),
    Event.countDocuments({ status: 'Published' }),
    Registration.countDocuments({ status: 'Confirmed' }),
  ]);

  res.status(200).json({
    success: true,
    stats: {
      totalOrganizations,
      activeOrganizations,
      totalEvents,
      publishedEvents,
      totalRegistrations,
    },
  });
});

exports.getAllOrganizations = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const query = {};
  if (status && status !== 'All') query.status = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { email: regex }];
  }

  const organizations = await Organization.find(query).sort({ createdAt: -1 });

  const orgIds = organizations.map((o) => o._id);
  const [eventCounts, regCounts] = await Promise.all([
    Event.aggregate([
      { $match: { organizationId: { $in: orgIds } } },
      { $group: { _id: '$organizationId', count: { $sum: 1 } } },
    ]),
    Registration.aggregate([
      { $match: { organizationId: { $in: orgIds } } },
      { $group: { _id: '$organizationId', count: { $sum: 1 } } },
    ]),
  ]);

  const evMap = new Map(eventCounts.map((e) => [e._id.toString(), e.count]));
  const regMap = new Map(regCounts.map((r) => [r._id.toString(), r.count]));

  const enriched = organizations.map((org) => ({
    ...org.toObject(),
    eventsCount: evMap.get(org._id.toString()) || 0,
    registrationsCount: regMap.get(org._id.toString()) || 0,
  }));

  res.status(200).json({
    success: true,
    organizations: enriched,
  });
});

exports.updateOrganizationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid organization ID.', 400);
  }
  if (!['active', 'inactive'].includes(status)) {
    throw new AppError('Status must be either active or inactive.', 400);
  }

  const org = await Organization.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  );
  if (!org) {
    throw new AppError('Organization not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: `Organization ${status === 'active' ? 'activated' : 'deactivated'} successfully.`,
    organization: org,
  });
});

exports.getAllEvents = asyncHandler(async (req, res) => {
  const { search, status } = req.query;
  const query = {};
  if (status && status !== 'All') query.status = status;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { category: regex }, { slug: regex }];
  }

  const events = await Event.find(query)
    .populate('organizationId', 'name email status')
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(200).json({
    success: true,
    events,
  });
});

exports.removeEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid event ID.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  await Registration.deleteMany({ eventId: event._id });
  await event.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Event removed by administrator.',
  });
});
