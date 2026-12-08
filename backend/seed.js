require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const User = require('./models/User');
const Doctor = require('./models/Doctor');
const Appointment = require('./models/Appointment');

/**
 * Seeds the database with default users and sample doctors.
 * Clears existing collections first so the script can be re-run safely.
 */
const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data in all collections
    await Appointment.deleteMany({});
    await Doctor.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared User, Doctor, and Appointment collections.');

    // Hash the shared seed password
    const hashedPassword = await bcrypt.hash('Password@123', 10);

    // Insert 3 default users (admin, doctor, patient)
    const users = await User.insertMany([
      {
        name: 'Admin User',
        email: 'admin123@gmail.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'admin',
      },
      {
        name: 'Doctor User',
        email: 'doctor123@gmail.com',
        password: hashedPassword,
        phone: '9876543211',
        role: 'doctor',
      },
      {
        name: 'Patient User',
        email: 'patient123@gmail.com',
        password: hashedPassword,
        phone: '9876543212',
        role: 'patient',
      },
    ]);
    console.log(`Created ${users.length} users:`);
    users.forEach((u) => console.log(`  - ${u.email} (${u.role})`));

    // Insert 4 doctors with different fees (one unavailable)
    const doctors = await Doctor.insertMany([
      {
        name: 'Dr. Aarav Sharma',
        specialization: 'General Physician',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Patel',
        specialization: 'Dermatologist',
        consultationFee: 800,
        isAvailable: true,
      },
      {
        name: 'Dr. Rohan Mehta',
        specialization: 'Cardiologist',
        consultationFee: 1500,
        isAvailable: true,
      },
      {
        name: 'Dr. Sneha Verma',
        specialization: 'Pediatrician',
        consultationFee: 600,
        isAvailable: false,
      },
    ]);
    console.log(`Created ${doctors.length} doctors:`);
    doctors.forEach((d) =>
      console.log(
        `  - ${d.name} (${d.specialization}) | Fee: Rs.${d.consultationFee} | Available: ${d.isAvailable}`
      )
    );

    // Ensure indexes are built so collections exist in MongoDB (including appointments)
    await Appointment.init();

    await mongoose.connection.close();
    console.log('Database seeding completed and connection closed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    await mongoose.connection.close();
    process.exit(1);
  }
};

seedDatabase();
