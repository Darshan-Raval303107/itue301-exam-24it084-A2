const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');

const router = express.Router();

// Patient: book an appointment
router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  bookAppointment
);

// Patient: view own appointments
router.get('/my', authGuard, authorize('patient'), getMyAppointments);

// Authenticated owner: cancel a booked appointment
router.patch('/:id/cancel', authGuard, cancelAppointment);

// Doctor: advance appointment status one step forward
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  updateAppointmentStatus
);

module.exports = router;
