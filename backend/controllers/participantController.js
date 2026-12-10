const mongoose = require('mongoose');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const buildRegistrationFilter = (eventId, queryParams) => {
  const { search, ticketCategoryId, startDate, endDate } = queryParams;
  const filter = { eventId };

  if (ticketCategoryId && ticketCategoryId !== 'All') {
    if (mongoose.Types.ObjectId.isValid(ticketCategoryId)) {
      filter.ticketCategoryId = new mongoose.Types.ObjectId(ticketCategoryId);
    }
  }

  if (startDate || endDate) {
    filter.registrationDate = {};
    if (startDate) {
      const s = new Date(startDate);
      if (!Number.isNaN(s.getTime())) filter.registrationDate.$gte = s;
    }
    if (endDate) {
      const e = new Date(endDate);
      if (!Number.isNaN(e.getTime())) {
        e.setHours(23, 59, 59, 999);
        filter.registrationDate.$lte = e;
      }
    }
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$or = [
      { registrationId: regex },
      { 'participantDetails.name': regex },
      { 'participantDetails.email': regex },
      { 'participantDetails.phone': regex },
    ];
  }

  return filter;
};

const escapeCsvCell = (value) => {
  if (value === null || value === undefined) return '""';
  const str = Array.isArray(value) ? value.join('; ') : String(value);
  return `"${str.replace(/"/g, '""')}"`;
};

exports.getEventRegistrations = asyncHandler(async (req, res) => {
  const event = req.event;
  const { page = 1, limit = 20 } = req.query;
  const filter = buildRegistrationFilter(event._id, req.query);

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [registrations, total] = await Promise.all([
    Registration.find(filter)
      .sort({ registrationDate: -1 })
      .skip(skip)
      .limit(limitNum),
    Registration.countDocuments(filter),
  ]);

  const ticketStats = event.ticketCategories.map((tc) => ({
    _id: tc._id,
    name: tc.name,
    quantity: tc.quantity,
    bookedCount: tc.bookedCount,
    remainingSeats: Math.max(0, tc.quantity - tc.bookedCount),
  }));

  res.status(200).json({
    success: true,
    registrations,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
    stats: {
      totalRegistrations: event.registeredCount,
      maxRegistrations: event.maxRegistrations,
      remainingSeats: Math.max(0, event.maxRegistrations - event.registeredCount),
      ticketStats,
    },
  });
});

exports.getRegistrationDetail = asyncHandler(async (req, res) => {
  const { registrationId } = req.params;
  const query = mongoose.Types.ObjectId.isValid(registrationId)
    ? { eventId: req.event._id, _id: registrationId }
    : { eventId: req.event._id, registrationId };

  const registration = await Registration.findOne(query);
  if (!registration) {
    throw new AppError('Registration not found for this event.', 404);
  }

  res.status(200).json({
    success: true,
    registration,
    formFields: req.event.registrationForm?.fields || [],
  });
});

exports.exportRegistrationsCsv = asyncHandler(async (req, res) => {
  const event = req.event;
  const filter = buildRegistrationFilter(event._id, req.query);

  const registrations = await Registration.find(filter).sort({ registrationDate: -1 });
  const formFields = event.registrationForm?.fields || [];

  const headers = [
    'Registration ID',
    'Participant Name',
    'Email',
    'Phone',
    'Ticket Category',
    'Status',
    'Registration Date',
    ...formFields.map((f) => f.label),
  ];

  const rows = registrations.map((reg) => {
    const custom = reg.customResponses || {};
    const baseCols = [
      reg.registrationId,
      reg.participantDetails?.name || '',
      reg.participantDetails?.email || '',
      reg.participantDetails?.phone || '',
      reg.ticketCategoryName,
      reg.status,
      new Date(reg.registrationDate).toISOString(),
    ];
    const dynamicCols = formFields.map((f) => custom[f.name] ?? '');
    return [...baseCols, ...dynamicCols].map(escapeCsvCell).join(',');
  });

  const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${event.slug}-registrations.csv"`
  );
  res.status(200).send(csvContent);
});
