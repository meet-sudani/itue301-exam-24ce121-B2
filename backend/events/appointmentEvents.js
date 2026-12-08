const EventEmitter = require('events');

/**
 * Custom EventEmitter for appointment domain events.
 */
class AppointmentEventEmitter extends EventEmitter {}

// Export a single shared instance across the entire Node process
const appointmentEvents = new AppointmentEventEmitter();

module.exports = appointmentEvents;
