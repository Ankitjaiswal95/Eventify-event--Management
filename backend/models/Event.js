const mongoose = require('mongoose');

const landingSectionSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: [
        'hero',
        'about',
        'highlights',
        'schedule',
        'speakers',
        'sponsors',
        'venue',
        'faqs',
        'contact',
      ],
    },
    title: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    data: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { _id: false }
);

const formFieldSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    type: {
      type: String,
      required: true,
      enum: [
        'short_text',
        'long_text',
        'email',
        'phone',
        'number',
        'dropdown',
        'radio',
        'checkbox',
        'date',
      ],
    },
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: '' },
    options: [{ type: String, trim: true }],
    order: { type: Number, default: 0 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

const ticketCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Ticket name is required'],
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: 500,
    },
    quantity: {
      type: Number,
      required: [true, 'Ticket quantity is required'],
      min: [1, 'Ticket quantity must be at least 1'],
    },
    bookedCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    startDate: {
      type: Date,
      required: [true, 'Registration start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Registration end date is required'],
    },
  },
  { _id: true }
);

const eventSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Event name is required'],
      trim: true,
      maxlength: [150, 'Event name cannot exceed 150 characters'],
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Event category is required'],
      trim: true,
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, 'Venue or location is required'],
      trim: true,
    },
    eventType: {
      type: String,
      enum: ['Online', 'Offline'],
      required: [true, 'Event type is required'],
    },
    organizerDetails: {
      name: {
        type: String,
        required: [true, 'Organizer name is required'],
        trim: true,
      },
      email: {
        type: String,
        required: [true, 'Contact email is required'],
        trim: true,
        lowercase: true,
      },
      phone: {
        type: String,
        required: [true, 'Contact phone is required'],
        trim: true,
      },
    },
    banner: {
      type: String,
      default: '',
    },
    logo: {
      type: String,
      default: '',
    },
    landingPage: {
      templateId: {
        type: String,
        default: 'modern-saas',
      },
      theme: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
      hero: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
      additionalImages: {
        type: [String],
        default: [],
      },
      sections: {
        type: [landingSectionSchema],
        default: [],
      },
    },
    registrationForm: {
      fields: {
        type: [formFieldSchema],
        default: [],
      },
    },
    ticketCategories: {
      type: [ticketCategorySchema],
      default: [],
    },
    maxRegistrations: {
      type: Number,
      required: true,
      min: [1, 'Maximum registrations must be at least 1'],
      default: 100,
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Draft', 'Published', 'Closed', 'Cancelled'],
      default: 'Draft',
      index: true,
    },
  },
  { timestamps: true }
);

eventSchema.index({ organizationId: 1, status: 1, date: 1 });

module.exports = mongoose.model('Event', eventSchema);
