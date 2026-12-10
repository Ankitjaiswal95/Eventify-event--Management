const AppError = require('../utils/AppError');

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details || null;

  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const keys = Object.keys(err.keyPattern || {});
    if (keys.includes('participantDetails.email')) {
      message = 'You have already registered for this event with this email address.';
    } else if (keys.includes('email')) {
      message = 'An account with this email already exists.';
    } else if (keys.includes('slug')) {
      message = 'An event with this URL slug already exists.';
    } else {
      message = 'Duplicate record conflict.';
    }
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const msgs = Object.values(err.errors).map((e) => e.message);
    message = msgs[0] || 'Validation error';
    details = msgs;
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded image exceeds the 5MB file size limit.'
        : err.message;
  }

  if (process.env.NODE_ENV !== 'production' && statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
