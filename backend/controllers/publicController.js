const crypto = require('crypto');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendRegistrationConfirmation } = require('../services/emailService');

const computeTicketAvailability = (ticket, event, now = new Date()) => {
  const remainingTicketSeats = Math.max(0, ticket.quantity - ticket.bookedCount);
  const eventRemainingSeats = Math.max(0, event.maxRegistrations - event.registeredCount);
  const start = new Date(ticket.startDate);
  const end = new Date(ticket.endDate);

  let available = true;
  let reason = 'Available';

  if (event.status !== 'Published') {
    available = false;
    reason = `Event is ${event.status}`;
  } else if (eventRemainingSeats <= 0) {
    available = false;
    reason = 'Event capacity full';
  } else if (remainingTicketSeats <= 0) {
    available = false;
    reason = 'Sold out';
  } else if (now < start) {
    available = false;
    reason = `Opens ${start.toLocaleDateString()}`;
  } else if (now > end) {
    available = false;
    reason = 'Registration closed';
  }

  return {
    _id: ticket._id,
    name: ticket.name,
    description: ticket.description,
    quantity: ticket.quantity,
    bookedCount: ticket.bookedCount,
    remainingSeats: Math.min(remainingTicketSeats, eventRemainingSeats),
    startDate: ticket.startDate,
    endDate: ticket.endDate,
    isAvailable: available,
    availabilityReason: reason,
  };
};

const validateDynamicResponses = (fields, responses = {}) => {
  const errors = [];
  const sanitized = {};

  for (const field of fields) {
    const rawVal = responses[field.name] !== undefined ? responses[field.name] : responses[field.id];
    const isEmpty =
      rawVal === undefined ||
      rawVal === null ||
      (typeof rawVal === 'string' && rawVal.trim() === '') ||
      (Array.isArray(rawVal) && rawVal.length === 0);

    if (field.required && isEmpty) {
      errors.push(`${field.label} is required.`);
      continue;
    }

    if (isEmpty) {
      sanitized[field.name] = field.type === 'checkbox' ? [] : '';
      continue;
    }

    if (field.type === 'email') {
      const emailVal = String(rawVal).trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(emailVal)) {
        errors.push(`${field.label} must be a valid email address.`);
      } else {
        sanitized[field.name] = emailVal;
      }
    } else if (field.type === 'phone') {
      const phoneVal = String(rawVal).trim();
      if (!/^[+\d\s()-]{7,20}$/.test(phoneVal)) {
        errors.push(`${field.label} must be a valid phone number.`);
      } else {
        sanitized[field.name] = phoneVal;
      }
    } else if (field.type === 'number') {
      const numVal = Number(rawVal);
      if (Number.isNaN(numVal)) {
        errors.push(`${field.label} must be a valid number.`);
      } else {
        sanitized[field.name] = numVal;
      }
    } else if (field.type === 'date') {
      const d = new Date(rawVal);
      if (Number.isNaN(d.getTime())) {
        errors.push(`${field.label} must be a valid date.`);
      } else {
        sanitized[field.name] = String(rawVal).trim();
      }
    } else if (field.type === 'dropdown' || field.type === 'radio') {
      const strVal = String(rawVal).trim();
      if (field.options?.length && !field.options.includes(strVal)) {
        errors.push(`${field.label} contains an invalid selection.`);
      } else {
        sanitized[field.name] = strVal;
      }
    } else if (field.type === 'checkbox') {
      const arrVal = Array.isArray(rawVal) ? rawVal.map((v) => String(v).trim()) : [String(rawVal).trim()];
      if (field.options?.length && arrVal.some((v) => !field.options.includes(v))) {
        errors.push(`${field.label} contains an invalid option.`);
      } else {
        sanitized[field.name] = arrVal;
      }
    } else {
      sanitized[field.name] = String(rawVal).trim();
    }
  }

  return { errors, sanitized };
};

const extractParticipantDetails = (fields, sanitized) => {
  const findValue = (candidateNames, fallbackType) => {
    for (const key of candidateNames) {
      if (sanitized[key]) return String(sanitized[key]).trim();
    }
    const matchingField = fields.find((f) => f.type === fallbackType && sanitized[f.name]);
    return matchingField ? String(sanitized[matchingField.name]).trim() : '';
  };

  const name = findValue(['fullName', 'full_name', 'name'], 'short_text') || 'Participant';
  const email = findValue(['email', 'email_address'], 'email').toLowerCase();
  const phone = findValue(['phone', 'phone_number', 'mobile'], 'phone');

  return { name, email, phone };
};

exports.listPublicEvents = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const query = { status: 'Published' };
  if (category && category !== 'All') query.category = category;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { description: regex }, { venue: regex }, { category: regex }];
  }

  const events = await Event.find(query)
    .populate('organizationId', 'name logo status')
    .sort({ date: 1 })
    .limit(30);

  const activeEvents = events
    .filter((ev) => ev.organizationId && ev.organizationId.status === 'active')
    .map((ev) => ({
      _id: ev._id,
      name: ev.name,
      slug: ev.slug,
      description: ev.description,
      category: ev.category,
      date: ev.date,
      startTime: ev.startTime,
      endTime: ev.endTime,
      venue: ev.venue,
      eventType: ev.eventType,
      banner: ev.banner,
      logo: ev.logo,
      maxRegistrations: ev.maxRegistrations,
      registeredCount: ev.registeredCount,
      remainingSeats: Math.max(0, ev.maxRegistrations - ev.registeredCount),
      organization: {
        name: ev.organizationId.name,
        logo: ev.organizationId.logo,
      },
    }));

  res.status(200).json({
    success: true,
    events: activeEvents,
  });
});

exports.getPublicEventBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const event = await Event.findOne({ slug: slug.toLowerCase().trim() }).populate(
    'organizationId',
    'name logo description status'
  );

  if (!event || !event.organizationId || event.organizationId.status !== 'active') {
    throw new AppError('Event not found.', 404);
  }

  if (event.status === 'Draft') {
    throw new AppError('This event is not published yet.', 404);
  }

  const now = new Date();
  const ticketCategories = event.ticketCategories.map((tc) =>
    computeTicketAvailability(tc, event, now)
  );

  const eventRemainingSeats = Math.max(0, event.maxRegistrations - event.registeredCount);

  res.status(200).json({
    success: true,
    event: {
      _id: event._id,
      name: event.name,
      slug: event.slug,
      description: event.description,
      category: event.category,
      date: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      venue: event.venue,
      eventType: event.eventType,
      organizerDetails: event.organizerDetails,
      banner: event.banner,
      logo: event.logo,
      landingPage: event.landingPage,
      registrationForm: event.registrationForm,
      ticketCategories,
      maxRegistrations: event.maxRegistrations,
      registeredCount: event.registeredCount,
      remainingSeats: eventRemainingSeats,
      status: event.status,
      organization: {
        _id: event.organizationId._id,
        name: event.organizationId.name,
        logo: event.organizationId.logo,
        description: event.organizationId.description,
      },
    },
  });
});

exports.registerForEvent = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { ticketCategoryId, responses } = req.body;

  if (!ticketCategoryId || !mongoose.Types.ObjectId.isValid(ticketCategoryId)) {
    throw new AppError('Please select a valid ticket category.', 400);
  }

  const event = await Event.findOne({ slug: slug.toLowerCase().trim() }).populate(
    'organizationId',
    'name status'
  );

  if (!event || !event.organizationId || event.organizationId.status !== 'active') {
    throw new AppError('Event not found.', 404);
  }

  if (event.status !== 'Published') {
    throw new AppError(
      event.status === 'Closed'
        ? 'Registrations for this event are closed.'
        : event.status === 'Cancelled'
        ? 'This event has been cancelled.'
        : 'This event is not accepting registrations yet.',
      400
    );
  }

  const ticketObjectId = new mongoose.Types.ObjectId(ticketCategoryId);
  const selectedTicket = event.ticketCategories.id(ticketObjectId);
  if (!selectedTicket) {
    throw new AppError('Selected ticket category does not exist for this event.', 404);
  }

  const now = new Date();
  if (now < new Date(selectedTicket.startDate)) {
    throw new AppError('Registration for this ticket category has not started yet.', 400);
  }
  if (now > new Date(selectedTicket.endDate)) {
    throw new AppError('Registration deadline for this ticket category has passed.', 400);
  }

  const fields = event.registrationForm?.fields || [];
  const { errors, sanitized } = validateDynamicResponses(fields, responses);
  if (errors.length > 0) {
    throw new AppError(errors[0], 400, errors);
  }

  const participantDetails = extractParticipantDetails(fields, sanitized);
  if (!participantDetails.email) {
    throw new AppError('A valid email address is required to complete registration.', 400);
  }

  // Fast duplicate check before attempting atomic reservation
  const existingRegistration = await Registration.exists({
    eventId: event._id,
    'participantDetails.email': participantDetails.email,
    status: 'Confirmed',
  });
  if (existingRegistration) {
    throw new AppError(
      'You have already registered for this event using this email address.',
      409
    );
  }

  // Atomic conditional seat reservation to prevent overbooking under concurrent traffic
  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: event._id,
      status: 'Published',
      'ticketCategories._id': ticketObjectId,
      $expr: {
        $and: [
          { $lt: ['$registeredCount', '$maxRegistrations'] },
          {
            $gt: [
              {
                $size: {
                  $filter: {
                    input: '$ticketCategories',
                    as: 'tc',
                    cond: {
                      $and: [
                        { $eq: ['$$tc._id', ticketObjectId] },
                        { $lt: ['$$tc.bookedCount', '$$tc.quantity'] },
                        { $lte: ['$$tc.startDate', now] },
                        { $gte: ['$$tc.endDate', now] },
                      ],
                    },
                  },
                },
              },
              0,
            ],
          },
        ],
      },
    },
    {
      $inc: {
        registeredCount: 1,
        'ticketCategories.$.bookedCount': 1,
      },
    },
    { new: true }
  );

  if (!reservedEvent) {
    throw new AppError(
      'No seats remaining for the selected ticket category or event capacity is full.',
      409
    );
  }

  const registrationId = `EVT-${new Date().getFullYear()}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  let registration;
  try {
    registration = await Registration.create({
      eventId: event._id,
      organizationId: event.organizationId._id,
      registrationId,
      participantDetails,
      customResponses: sanitized,
      ticketCategoryId: selectedTicket._id,
      ticketCategoryName: selectedTicket.name,
      registrationDate: now,
      status: 'Confirmed',
    });
  } catch (err) {
    // Roll back atomic increment if creating registration fails (e.g. concurrent duplicate email)
    await Event.updateOne(
      { _id: event._id, 'ticketCategories._id': ticketObjectId },
      {
        $inc: {
          registeredCount: -1,
          'ticketCategories.$.bookedCount': -1,
        },
      }
    );
    throw err;
  }

  // Send confirmation email asynchronously/non-blocking on SMTP failure
  const emailResult = await sendRegistrationConfirmation({
    to: participantDetails.email,
    participantName: participantDetails.name,
    registrationId: registration.registrationId,
    eventName: event.name,
    ticketCategoryName: selectedTicket.name,
    eventDate: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    venue: event.venue,
    eventType: event.eventType,
    organizationName: event.organizationId.name,
  });

  res.status(201).json({
    success: true,
    message: 'Registration confirmed successfully!',
    emailSent: emailResult.sent,
    confirmation: {
      registrationId: registration.registrationId,
      eventName: event.name,
      eventSlug: event.slug,
      participantName: participantDetails.name,
      participantEmail: participantDetails.email,
      ticketCategory: selectedTicket.name,
      eventDate: event.date,
      startTime: event.startTime,
      endTime: event.endTime,
      eventLocation: event.venue,
      eventType: event.eventType,
      organizationName: event.organizationId.name,
      registrationDate: registration.registrationDate,
    },
  });
});

exports.getConfirmationByRegistrationId = asyncHandler(async (req, res) => {
  const { registrationId } = req.params;
  const registration = await Registration.findOne({ registrationId }).populate({
    path: 'eventId',
    select: 'name slug date startTime endTime venue eventType organizationId',
    populate: { path: 'organizationId', select: 'name' },
  });

  if (!registration || !registration.eventId) {
    throw new AppError('Registration record not found.', 404);
  }

  res.status(200).json({
    success: true,
    confirmation: {
      registrationId: registration.registrationId,
      eventName: registration.eventId.name,
      eventSlug: registration.eventId.slug,
      participantName: registration.participantDetails.name,
      participantEmail: registration.participantDetails.email,
      ticketCategory: registration.ticketCategoryName,
      eventDate: registration.eventId.date,
      startTime: registration.eventId.startTime,
      endTime: registration.eventId.endTime,
      eventLocation: registration.eventId.venue,
      eventType: registration.eventId.eventType,
      organizationName: registration.eventId.organizationId?.name || '',
      registrationDate: registration.registrationDate,
    },
  });
});
