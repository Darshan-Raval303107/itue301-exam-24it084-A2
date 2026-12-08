const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const cache = require('../utils/cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

/**
 * GET /api/v1/doctors
 * Public route. Returns all doctors, using node-cache under 'doctors:all'.
 */
const getDoctors = async (req, res, next) => {
  try {
    // 1. Check cache first
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);
    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        data: cachedDoctors,
      });
    }

    // 2. Cache miss: query MongoDB and store in cache
    const doctors = await Doctor.find().lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      data: doctors,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Protected route (doctor role only). Toggles a doctor's availability and clears cache.
 */
const toggleDoctorAvailability = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format before querying DB
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID.',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    // Toggle availability and save
    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    // Invalidate cached doctor list so next GET fetches fresh data
    cache.del(DOCTORS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: doctor,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDoctors, toggleDoctorAvailability };
