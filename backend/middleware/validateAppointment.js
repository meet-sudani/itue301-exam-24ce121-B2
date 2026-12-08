const mongoose = require('mongoose');
const { ALLOWED_TIME_SLOTS, VISIT_TYPES, toMidnightUTC } = require('../utils/constants');

/**
 * Validates appointment booking request body BEFORE any database call.
 * Checks doctorId, date (valid & not in the past), timeSlot, and visitType.
 */
const validateAppointment = (req, res, next) => {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid or missing doctorId.',
    });
  }

  const parsedDate = toMidnightUTC(date);
  if (!parsedDate) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date. Use YYYY-MM-DD format.',
    });
  }

  const now = new Date();
  const todayUTC = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0, 0)
  );
  if (parsedDate < todayUTC) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: `Invalid visitType. Allowed values: ${VISIT_TYPES.join(', ')}.`,
    });
  }

  // Attach normalized date and visitType for downstream controller
  req.normalizedAppointment = {
    doctorId,
    date: parsedDate,
    timeSlot,
    visitType: visitType || 'in-person',
  };

  return next();
};

module.exports = validateAppointment;
