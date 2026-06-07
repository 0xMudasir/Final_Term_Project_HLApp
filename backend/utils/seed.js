/**
 * Seed script — populates the database with:
 *   - 1 admin
 *   - 15 doctors (User account + Doctor profile)
 *   - 15 patients (User account + Patient profile)
 *
 * Run with:  npm run seed   (or)   node utils/seed.js
 *
 * WARNING: this clears the users, doctors and patients collections first.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Treatment = require('../models/Treatment');
const Prescription = require('../models/Prescription');
const Notification = require('../models/Notification');

const DEFAULT_PASSWORD = 'password123';

const specializations = [
  'Cardiology',
  'Dermatology',
  'Neurology',
  'Pediatrics',
  'Orthopedics',
  'Gynecology',
  'Psychiatry',
  'General Medicine',
  'ENT',
  'Ophthalmology',
  'Urology',
  'Oncology',
  'Endocrinology',
  'Gastroenterology',
  'Pulmonology',
];

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const genders = ['male', 'female', 'other'];

const doctorFirstNames = [
  'Ayesha', 'Bilal', 'Farah', 'Hamza', 'Iqra', 'Junaid', 'Khadija', 'Laiba',
  'Mahnoor', 'Noman', 'Omar', 'Rabia', 'Sana', 'Talha', 'Usman',
];
const patientFirstNames = [
  'Abdullah', 'Bushra', 'Daniyal', 'Eman', 'Faizan', 'Gul', 'Hina', 'Imran',
  'Jawad', 'Kiran', 'Lubna', 'Maaz', 'Nida', 'Owais', 'Paras',
];
const lastNames = [
  'Khan', 'Ahmed', 'Malik', 'Sheikh', 'Butt', 'Raza', 'Hussain', 'Qureshi',
  'Chaudhry', 'Farooq', 'Javed', 'Saeed', 'Akhtar', 'Nawaz', 'Yousaf',
];

// Pick a random subset of available weekdays (3-5 days).
const randomAvailability = () => {
  const shuffled = [...weekdays].sort(() => Math.random() - 0.5);
  const count = 3 + Math.floor(Math.random() * 3);
  return shuffled.slice(0, count).sort((a, b) => weekdays.indexOf(a) - weekdays.indexOf(b));
};

const seed = async () => {
  await connectDB();

  console.log('🧹 Clearing all collections (full reset)...');
  await Promise.all([
    User.deleteMany({}),
    Doctor.deleteMany({}),
    Patient.deleteMany({}),
    Appointment.deleteMany({}),
    Treatment.deleteMany({}),
    Prescription.deleteMany({}),
    Notification.deleteMany({}),
  ]);

  // --- Admin ---
  await User.create({
    name: 'System Admin',
    email: 'admin@healthlink.com',
    password: DEFAULT_PASSWORD,
    role: 'admin',
  });
  console.log('👑 Created admin: admin@healthlink.com');

  // --- Doctors ---
  for (let i = 0; i < 15; i++) {
    const name = `Dr. ${doctorFirstNames[i]} ${lastNames[i]}`;
    const email = `doctor${i + 1}@healthlink.com`;
    const user = await User.create({ name, email, password: DEFAULT_PASSWORD, role: 'doctor' });
    await Doctor.create({
      userId: user._id,
      name,
      email,
      specialization: specializations[i],
      phone: `0300${String(1000000 + i).padStart(7, '0')}`,
      availability: randomAvailability(),
      fee: 1000 + i * 250,
    });
  }
  console.log('🩺 Created 15 doctors: doctor1@healthlink.com ... doctor15@healthlink.com');

  // --- Patients ---
  for (let i = 0; i < 15; i++) {
    const name = `${patientFirstNames[i]} ${lastNames[14 - i]}`;
    const email = `patient${i + 1}@healthlink.com`;
    const user = await User.create({ name, email, password: DEFAULT_PASSWORD, role: 'patient' });
    await Patient.create({
      userId: user._id,
      name,
      age: 18 + Math.floor(Math.random() * 60),
      gender: genders[i % genders.length],
      phone: `0311${String(2000000 + i).padStart(7, '0')}`,
      address: `House ${i + 1}, Sector ${String.fromCharCode(65 + (i % 6))}, Islamabad`,
      bloodGroup: bloodGroups[i % bloodGroups.length],
      medicalHistory: i % 3 === 0 ? ['Hypertension'] : [],
    });
  }
  console.log('🧑‍🤝‍🧑 Created 15 patients: patient1@healthlink.com ... patient15@healthlink.com');

  console.log(`\n✅ Seeding complete. Default password for everyone: "${DEFAULT_PASSWORD}"`);
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(async (error) => {
  console.error('❌ Seeding failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
