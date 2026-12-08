require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const authRoutes = require('./routes/auth');
const doctorRoutes = require('./routes/doctors');
const appointmentRoutes = require('./routes/appointments');

// Register event listeners once at startup
require('./listeners/reminderListener');

const app = express();

// Connect to MongoDB
connectDB();

// 1. Core & logging middleware (runs before routes)
app.use(express.json());
app.use(cors());
app.use(requestLogger);

// 2. API v1 routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/doctors', doctorRoutes);
app.use('/api/v1/appointments', appointmentRoutes);

// 3. 404 & global error-handling middleware (must be registered last)
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`MediSlot server running on port ${PORT}`);
});
