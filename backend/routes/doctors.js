const express = require('express');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const {
  getDoctors,
  toggleDoctorAvailability,
} = require('../controllers/doctorController');

const router = express.Router();

// Public: list all doctors (cached)
router.get('/', getDoctors);

// Doctor-only: toggle doctor availability
router.patch('/:id', authGuard, authorize('doctor'), toggleDoctorAvailability);

module.exports = router;
