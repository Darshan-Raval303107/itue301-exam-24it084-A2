const EventEmitter = require('events');

/**
 * Shared EventEmitter for appointment lifecycle events.
 */
class AppointmentEvents extends EventEmitter {}

// Export a single shared instance across the application
module.exports = new AppointmentEvents();
