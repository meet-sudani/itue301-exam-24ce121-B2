const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Register the appointment-booked listener once when the server starts.
 * Simulates a 2-second SMS reminder asynchronously without blocking HTTP responses.
 */
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    console.log(
      `[REMINDER] start | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | doctor=${doctorName} | date=${date} | timeSlot=${timeSlot}`
    );

    await delay(2000);

    console.log(
      `[REMINDER] done  | ${new Date().toISOString()} | appointmentNo=${appointmentNo} | SMS reminder sent`
    );
  } catch (err) {
    console.error(
      `[REMINDER] error | ${new Date().toISOString()} | ${err.message}`
    );
  }
});

module.exports = appointmentEvents;
