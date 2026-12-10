const jwt = require('jsonwebtoken');
const Organization = require('../models/Organization');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { uploadImage } = require('../services/uploadService');

const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

const sanitizeOrg = (org) => ({
  _id: org._id,
  name: org.name,
  email: org.email,
  phone: org.phone,
  logo: org.logo,
  description: org.description,
  status: org.status,
  role: org.role,
  createdAt: org.createdAt,
});

exports.register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, description } = req.body;

  if (!name || !email || !phone || !password || !description) {
    throw new AppError('All organization fields are required.', 400);
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existing = await Organization.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An organization with this email is already registered.', 409);
  }

  let logoUrl = '';
  if (req.file) {
    logoUrl = await uploadImage(req.file, 'organizations');
  } else if (req.body.logo) {
    logoUrl = req.body.logo;
  }

  const organization = await Organization.create({
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    description: description.trim(),
    logo: logoUrl,
  });

  const token = signToken(organization._id, organization.role);

  res.status(201).json({
    success: true,
    message: 'Organization registered successfully.',
    token,
    user: sanitizeOrg(organization),
  });
});

exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const organization = await Organization.findOne({
    email: email.toLowerCase().trim(),
  }).select('+password');

  if (!organization || !(await organization.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  if (organization.status !== 'active') {
    throw new AppError(
      'Your organization account is deactivated. Please contact the administrator.',
      403
    );
  }

  const token = signToken(organization._id, organization.role);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    token,
    user: sanitizeOrg(organization),
  });
});

exports.logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

exports.getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.role === 'admin'
      ? {
          _id: req.user._id,
          name: req.user.name,
          email: req.user.email,
          role: req.user.role,
          createdAt: req.user.createdAt,
        }
      : sanitizeOrg(req.user),
  });
});

exports.updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, description } = req.body;
  const organization = await Organization.findById(req.user._id);
  if (!organization) {
    throw new AppError('Organization not found.', 404);
  }

  if (name) organization.name = name.trim();
  if (phone) organization.phone = phone.trim();
  if (description) organization.description = description.trim();
  if (req.file) {
    organization.logo = await uploadImage(req.file, 'organizations');
  }

  await organization.save();

  res.status(200).json({
    success: true,
    message: 'Organization profile updated.',
    user: sanitizeOrg(organization),
  });
});

exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    throw new AppError('Please provide current password and a new password (min 6 chars).', 400);
  }

  const organization = await Organization.findById(req.user._id).select('+password');
  if (!(await organization.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 401);
  }

  organization.password = newPassword;
  await organization.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});
