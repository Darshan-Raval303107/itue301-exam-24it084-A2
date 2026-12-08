const appointmentEvents = require('../events/appointmentEvents');

/**
 * Simulates sending an SMS reminder asynchronously (2 seconds)
 * whenever a new appointment is booked.
 */
appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload;

    console.log(
      `[REMINDER] start ${new Date().toISOString()} | ${appointmentNo} - ${doctorName} (${date} ${timeSlot})`
    );

    // Simulate a 2-second SMS gateway delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done ${new Date().toISOString()} | SMS sent for ${appointmentNo}`
    );
  } catch (error) {
    // Log error without crashing the server
    console.error(`[REMINDER] error ${new Date().toISOString()}:`, error.message);
  }
});
