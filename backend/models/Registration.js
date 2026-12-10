const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true,
    },
    registrationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    participantDetails: {
      name: {
        type: String,
        required: [true, 'Participant name is required'],
        trim: true,
      },
      email: {
        type: String,
        required: [true, 'Participant email is required'],
        lowercase: true,
        trim: true,
      },
      phone: {
        type: String,
        trim: true,
        default: '',
      },
    },
    customResponses: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    ticketCategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    ticketCategoryName: {
      type: String,
      required: true,
      trim: true,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    status: {
      type: String,
      enum: ['Confirmed', 'Cancelled'],
      default: 'Confirmed',
    },
  },
  { timestamps: true }
);

// Prevent duplicate confirmed registrations for the same email on the same event
registrationSchema.index(
  { eventId: 1, 'participantDetails.email': 1 },
  {
    unique: true,
    partialFilterExpression: { status: 'Confirmed' },
  }
);

registrationSchema.index({ organizationId: 1, registrationDate: -1 });
registrationSchema.index({ eventId: 1, ticketCategoryId: 1 });

module.exports = mongoose.model('Registration', registrationSchema);
