const Event = require('../models/Event');
const Registration = require('../models/Registration');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { generateUniqueSlug, toSlugBase } = require('../utils/slugify');
const { uploadImage } = require('../services/uploadService');
const {
  createDefaultLandingPage,
  DEFAULT_FORM_FIELDS,
} = require('../utils/defaultEventConfig');

const parseJsonField = (val, fallback) => {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
};

exports.createEvent = asyncHandler(async (req, res) => {
  const {
    name,
    description,
    category,
    date,
    startTime,
    endTime,
    venue,
    eventType,
    organizerName,
    contactEmail,
    contactPhone,
    maxRegistrations,
  } = req.body;

  const organizerDetails = parseJsonField(req.body.organizerDetails, {
    name: organizerName || req.user.name,
    email: contactEmail || req.user.email,
    phone: contactPhone || req.user.phone,
  });

  if (
    !name ||
    !description ||
    !category ||
    !date ||
    !startTime ||
    !endTime ||
    !venue ||
    !eventType ||
    !organizerDetails.name ||
    !organizerDetails.email ||
    !organizerDetails.phone
  ) {
    throw new AppError('Please fill in all required event and organizer fields.', 400);
  }

  let bannerUrl = req.body.banner || '';
  let logoUrl = req.body.logo || '';

  if (req.files?.banner?.[0]) {
    bannerUrl = await uploadImage(req.files.banner[0], 'events/banners');
  }
  if (req.files?.logo?.[0]) {
    logoUrl = await uploadImage(req.files.logo[0], 'events/logos');
  }

  const slug = await generateUniqueSlug(Event, req.body.slug || name);
  const eventDate = new Date(date);
  if (Number.isNaN(eventDate.getTime())) {
    throw new AppError('Invalid event date.', 400);
  }

  const parsedTickets = parseJsonField(req.body.ticketCategories, null);
  const capacity = Number(maxRegistrations) > 0 ? Number(maxRegistrations) : 200;

  const defaultEndDate = new Date(eventDate);
  defaultEndDate.setHours(23, 59, 59, 999);

  const ticketCategories =
    Array.isArray(parsedTickets) && parsedTickets.length > 0
      ? parsedTickets
      : [
          {
            name: 'General Pass',
            description: 'Free general admission pass for attendees.',
            quantity: capacity,
            bookedCount: 0,
            startDate: new Date(),
            endDate: defaultEndDate > new Date() ? defaultEndDate : new Date(Date.now() + 30 * 86400000),
          },
        ];

  const eventPayload = {
    organizationId: req.user._id,
    name: name.trim(),
    slug,
    description: description.trim(),
    category: category.trim(),
    date: eventDate,
    startTime: startTime.trim(),
    endTime: endTime.trim(),
    venue: venue.trim(),
    eventType,
    organizerDetails: {
      name: organizerDetails.name.trim(),
      email: organizerDetails.email.trim().toLowerCase(),
      phone: organizerDetails.phone.trim(),
    },
    banner: bannerUrl,
    logo: logoUrl,
    maxRegistrations: capacity,
    ticketCategories,
    registrationForm: { fields: DEFAULT_FORM_FIELDS },
    status: 'Draft',
  };

  eventPayload.landingPage = createDefaultLandingPage(eventPayload);

  const created = await Event.create(eventPayload);

  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    event: created,
  });
});

exports.getEvents = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 12 } = req.query;
  const query = { organizationId: req.user._id };

  if (status && status !== 'All') {
    query.status = status;
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    query.$or = [{ name: regex }, { category: regex }, { venue: regex }, { slug: regex }];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [events, total] = await Promise.all([
    Event.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    Event.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    events,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

exports.getEventById = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    event: req.event,
  });
});

exports.updateEvent = asyncHandler(async (req, res) => {
  const event = req.event;
  const {
    name,
    slug,
    description,
    category,
    date,
    startTime,
    endTime,
    venue,
    eventType,
    organizerName,
    contactEmail,
    contactPhone,
    maxRegistrations,
  } = req.body;

  if (name) event.name = name.trim();
  if (description) event.description = description.trim();
  if (category) event.category = category.trim();
  if (date) {
    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid event date.', 400);
    }
    event.date = parsedDate;
  }
  if (startTime) event.startTime = startTime.trim();
  if (endTime) event.endTime = endTime.trim();
  if (venue) event.venue = venue.trim();
  if (eventType) event.eventType = eventType;

  const organizerDetails = parseJsonField(req.body.organizerDetails, null);
  if (organizerDetails) {
    event.organizerDetails = {
      name: (organizerDetails.name || event.organizerDetails.name).trim(),
      email: (organizerDetails.email || event.organizerDetails.email).trim().toLowerCase(),
      phone: (organizerDetails.phone || event.organizerDetails.phone).trim(),
    };
  } else {
    if (organizerName) event.organizerDetails.name = organizerName.trim();
    if (contactEmail) event.organizerDetails.email = contactEmail.trim().toLowerCase();
    if (contactPhone) event.organizerDetails.phone = contactPhone.trim();
  }

  if (maxRegistrations !== undefined) {
    const cap = Number(maxRegistrations);
    if (Number.isNaN(cap) || cap < event.registeredCount) {
      throw new AppError(
        `Maximum registrations cannot be less than current registrations (${event.registeredCount}).`,
        400
      );
    }
    event.maxRegistrations = cap;
  }

  if (slug && toSlugBase(slug) !== event.slug) {
    event.slug = await generateUniqueSlug(Event, slug, event._id);
  }

  if (req.files?.banner?.[0]) {
    event.banner = await uploadImage(req.files.banner[0], 'events/banners');
    if (event.landingPage?.hero) {
      event.landingPage.hero.bannerUrl = event.banner;
      event.markModified('landingPage');
    }
  }
  if (req.files?.logo?.[0]) {
    event.logo = await uploadImage(req.files.logo[0], 'events/logos');
  }

  await event.save();

  res.status(200).json({
    success: true,
    message: 'Event updated successfully.',
    event,
  });
});

exports.deleteEvent = asyncHandler(async (req, res) => {
  await Registration.deleteMany({ eventId: req.event._id });
  await req.event.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Event and associated registrations deleted.',
  });
});

exports.togglePublishEvent = asyncHandler(async (req, res) => {
  const event = req.event;
  const requestedStatus = req.body.status;

  let nextStatus;
  if (requestedStatus === 'Published' || requestedStatus === 'Draft') {
    nextStatus = requestedStatus;
  } else {
    nextStatus = event.status === 'Published' ? 'Draft' : 'Published';
  }

  if (nextStatus === 'Published') {
    if (!event.ticketCategories || event.ticketCategories.length === 0) {
      throw new AppError('Please add at least one ticket category before publishing.', 400);
    }
  }

  event.status = nextStatus;
  await event.save();

  res.status(200).json({
    success: true,
    message:
      nextStatus === 'Published'
        ? 'Event published and live for public registrations.'
        : 'Event moved back to Draft.',
    event,
  });
});

exports.closeOrCancelEvent = asyncHandler(async (req, res) => {
  const event = req.event;
  const nextStatus = req.body.status === 'Cancelled' ? 'Cancelled' : 'Closed';

  event.status = nextStatus;
  await event.save();

  res.status(200).json({
    success: true,
    message:
      nextStatus === 'Cancelled'
        ? 'Event has been cancelled.'
        : 'Registrations have been closed for this event.',
    event,
  });
});

exports.updateLandingPage = asyncHandler(async (req, res) => {
  const event = req.event;
  const { templateId, theme, hero, additionalImages, sections } = req.body;

  const existing = event.landingPage || {};
  const normalizedSections = Array.isArray(sections)
    ? sections.map((sec, index) => ({
        id: sec.id || `sec-${sec.type}-${index}`,
        type: sec.type,
        title: sec.title || sec.type,
        enabled: sec.enabled !== undefined ? Boolean(sec.enabled) : true,
        order: index,
        data: sec.data || {},
      }))
    : existing.sections || [];

  event.landingPage = {
    templateId: templateId || existing.templateId || 'modern-saas',
    theme: theme || existing.theme || {},
    hero: hero || existing.hero || {},
    additionalImages: Array.isArray(additionalImages)
      ? additionalImages
      : existing.additionalImages || [],
    sections: normalizedSections,
  };

  if (hero?.bannerUrl) {
    event.banner = hero.bannerUrl;
  }

  event.markModified('landingPage');
  await event.save();

  res.status(200).json({
    success: true,
    message: 'Landing page configuration saved.',
    landingPage: event.landingPage,
    event,
  });
});

exports.updateRegistrationForm = asyncHandler(async (req, res) => {
  const event = req.event;
  const { fields } = req.body;

  if (!Array.isArray(fields) || fields.length === 0) {
    throw new AppError('Registration form must contain at least one field.', 400);
  }

  const allowedTypes = [
    'short_text',
    'long_text',
    'email',
    'phone',
    'number',
    'dropdown',
    'radio',
    'checkbox',
    'date',
  ];

  const seenNames = new Set();
  const normalizedFields = fields.map((field, index) => {
    if (!field.label || !field.label.trim()) {
      throw new AppError(`Field at position ${index + 1} must have a label.`, 400);
    }
    if (!allowedTypes.includes(field.type)) {
      throw new AppError(`Unsupported field type: ${field.type}`, 400);
    }
    let cleanName = (field.name || field.label)
      .toString()
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
    if (!cleanName) cleanName = `field_${index}`;
    while (seenNames.has(cleanName)) {
      cleanName = `${cleanName}_${index}`;
    }
    seenNames.add(cleanName);

    const needsOptions = ['dropdown', 'radio', 'checkbox'].includes(field.type);
    const options = Array.isArray(field.options)
      ? field.options.map((o) => String(o).trim()).filter(Boolean)
      : [];

    if (needsOptions && options.length === 0) {
      throw new AppError(`Field "${field.label}" requires at least one option.`, 400);
    }

    return {
      id: field.id || `field_${cleanName}_${index}`,
      name: cleanName,
      label: field.label.trim(),
      type: field.type,
      required: Boolean(field.required),
      placeholder: (field.placeholder || '').trim(),
      options,
      order: index,
      isDefault: Boolean(field.isDefault),
    };
  });

  const hasEmail = normalizedFields.some((f) => f.type === 'email');
  if (!hasEmail) {
    throw new AppError('Registration form must include at least one Email field.', 400);
  }

  event.registrationForm = { fields: normalizedFields };
  event.markModified('registrationForm');
  await event.save();

  res.status(200).json({
    success: true,
    message: 'Registration form saved.',
    registrationForm: event.registrationForm,
    event,
  });
});

exports.updateTickets = asyncHandler(async (req, res) => {
  const event = req.event;
  const { maxRegistrations, ticketCategories } = req.body;

  if (maxRegistrations !== undefined) {
    const cap = Number(maxRegistrations);
    if (Number.isNaN(cap) || cap < 1) {
      throw new AppError('Maximum registrations must be at least 1.', 400);
    }
    if (cap < event.registeredCount) {
      throw new AppError(
        `Maximum registrations cannot be less than current bookings (${event.registeredCount}).`,
        400
      );
    }
    event.maxRegistrations = cap;
  }

  if (!Array.isArray(ticketCategories) || ticketCategories.length === 0) {
    throw new AppError('At least one ticket category is required.', 400);
  }

  const existingMap = new Map(
    event.ticketCategories.map((tc) => [tc._id.toString(), tc])
  );

  const normalizedTickets = ticketCategories.map((tc, idx) => {
    if (!tc.name || !tc.name.trim()) {
      throw new AppError(`Ticket category #${idx + 1} requires a name.`, 400);
    }
    const quantity = Number(tc.quantity);
    if (Number.isNaN(quantity) || quantity < 1) {
      throw new AppError(`Ticket "${tc.name}" must have quantity >= 1.`, 400);
    }

    const startDate = new Date(tc.startDate);
    const endDate = new Date(tc.endDate);
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      throw new AppError(`Ticket "${tc.name}" has invalid registration dates.`, 400);
    }
    if (endDate < startDate) {
      throw new AppError(`Ticket "${tc.name}" end date must be after start date.`, 400);
    }

    const existing = tc._id ? existingMap.get(String(tc._id)) : null;
    const bookedCount = existing ? existing.bookedCount : 0;

    if (quantity < bookedCount) {
      throw new AppError(
        `Ticket "${tc.name}" quantity (${quantity}) cannot be less than booked seats (${bookedCount}).`,
        400
      );
    }

    return {
      ...(existing ? { _id: existing._id } : {}),
      name: tc.name.trim(),
      description: (tc.description || '').trim(),
      quantity,
      bookedCount,
      startDate,
      endDate,
    };
  });

  // Prevent removing a ticket category that already has confirmed bookings
  const retainedIds = new Set(
    normalizedTickets.filter((t) => t._id).map((t) => t._id.toString())
  );
  for (const existing of event.ticketCategories) {
    if (existing.bookedCount > 0 && !retainedIds.has(existing._id.toString())) {
      throw new AppError(
        `Cannot delete "${existing.name}" because it already has ${existing.bookedCount} registrations.`,
        400
      );
    }
  }

  event.ticketCategories = normalizedTickets;
  await event.save();

  res.status(200).json({
    success: true,
    message: 'Ticket categories and capacity updated.',
    ticketCategories: event.ticketCategories,
    maxRegistrations: event.maxRegistrations,
    event,
  });
});
