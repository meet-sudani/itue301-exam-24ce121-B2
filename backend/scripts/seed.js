require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');

/**
 * Seed initial doctors (at least 3, with at least 1 having isAvailable: false)
 * plus a demo doctor account (role assigned directly in DB) and demo patient account.
 */
const seedDatabase = async () => {
  try {
    await connectDB();

    // Seed Doctors (reset or upsert cleanly by name)
    const doctorsData = [
      {
        name: 'Dr. Aarav Mehta',
        specialization: 'Cardiology',
        consultationFee: 500,
        isAvailable: true,
      },
      {
        name: 'Dr. Priya Sharma',
        specialization: 'Dermatology',
        consultationFee: 400,
        isAvailable: true,
      },
      {
        name: 'Dr. Vikram Patel',
        specialization: 'Orthopedics',
        consultationFee: 650,
        isAvailable: true,
      },
      {
        name: 'Dr. Neha Desai',
        specialization: 'Pediatrics',
        consultationFee: 450,
        isAvailable: false,
      },
    ];

    for (const doc of doctorsData) {
      await Doctor.findOneAndUpdate({ name: doc.name }, doc, {
        upsert: true,
        new: true,
        runValidators: true,
      });
    }

    // Create demo doctor login account directly in MongoDB (never via /auth/register)
    const doctorPasswordHash = await bcrypt.hash('Doctor@123', 10);
    await User.findOneAndUpdate(
      { email: 'doctor@medislot.com' },
      {
        name: 'Dr. Aarav Mehta',
        email: 'doctor@medislot.com',
        password: doctorPasswordHash,
        phone: '9876543210',
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );

    // Create demo patient login account
    const patientPasswordHash = await bcrypt.hash('Patient@123', 10);
    await User.findOneAndUpdate(
      { email: 'patient@medislot.com' },
      {
        name: 'Meet Sudani',
        email: 'patient@medislot.com',
        password: patientPasswordHash,
        phone: '9123456789',
        role: 'patient',
      },
      { upsert: true, new: true, runValidators: true }
    );

    const allDoctors = await Doctor.find().sort({ name: 1 });
    console.log(`Seeded ${allDoctors.length} doctors (including unavailable doctor).`);
    console.log('Seeded demo accounts:');
    console.log('  Patient -> patient@medislot.com / Patient@123 (role: patient)');
    console.log('  Doctor  -> doctor@medislot.com  / Doctor@123  (role: doctor)');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
