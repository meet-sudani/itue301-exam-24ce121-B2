/**
 * 404 handler for unknown API routes.
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

/**
 * Global error handler registered last in Express pipeline.
 * Maps Mongoose errors to clean JSON responses without exposing stack traces.
 */
const errorHandler = (err, req, res, next) => {
  // Mongoose schema validation error -> 400
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
      messages,
    });
  }

  // Mongoose invalid ObjectId -> 400
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'resource'} ID format.`,
    });
  }

  // MongoDB duplicate key error (11000) -> 409
  if (err.code === 11000) {
    const keyPattern = err.keyPattern || {};
    let message = 'Duplicate record conflict.';
    if (keyPattern.email) {
      message = 'An account with this email is already registered.';
    } else if (keyPattern.doctorId && keyPattern.date && keyPattern.timeSlot) {
      message = 'This time slot is already booked for the selected doctor.';
    } else if (keyPattern.appointmentNo) {
      message = 'Duplicate appointment number conflict. Please retry.';
    }
    return res.status(409).json({
      success: false,
      message,
    });
  }

  // Malformed JSON body -> 400
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request payload.',
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode >= 500
      ? 'An unexpected server error occurred.'
      : err.message || 'Request failed.';

  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl} -> ${err.message}`);
  }

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};
