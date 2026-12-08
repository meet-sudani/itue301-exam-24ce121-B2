const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

const VISIT_TYPES = ['in-person', 'video'];

const APPOINTMENT_STATUSES = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

// Forward-only status transition map
const NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

/**
 * Compute consultation fee based on visit type.
 * Video visits are 80% of consultationFee rounded to nearest rupee.
 */
const calculateFee = (consultationFee, visitType) => {
  if (visitType === 'video') {
    return Math.round(consultationFee * 0.8);
  }
  return consultationFee;
};

/**
 * Parse a date string (YYYY-MM-DD or ISO) into midnight UTC Date.
 * Returns null if the date string is invalid.
 */
const toMidnightUTC = (dateInput) => {
  if (!dateInput) return null;
  const str = String(dateInput).trim();
  const datePartMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (datePartMatch) {
    const year = Number(datePartMatch[1]);
    const month = Number(datePartMatch[2]) - 1;
    const day = Number(datePartMatch[3]);
    const utcDate = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
    if (
      utcDate.getUTCFullYear() !== year ||
      utcDate.getUTCMonth() !== month ||
      utcDate.getUTCDate() !== day
    ) {
      return null;
    }
    return utcDate;
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 0, 0, 0, 0)
  );
};

module.exports = {
  ALLOWED_TIME_SLOTS,
  VISIT_TYPES,
  APPOINTMENT_STATUSES,
  NEXT_STATUS,
  calculateFee,
  toMidnightUTC,
};
