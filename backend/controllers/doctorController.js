const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { formatMongooseError } = require('../utils/errorResponse');

/**
 * @desc    List all doctors
 * @route   GET /api/doctors
 * @access  Authenticated (any role — patients need this to book)
 */
const getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    return res.status(200).json({ count: doctors.length, doctors });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Get a single doctor by id
 * @route   GET /api/doctors/:id
 * @access  Authenticated
 */
const getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    return res.status(200).json({ doctor });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Create a doctor (also creates a linked login account)
 * @route   POST /api/doctors
 * @access  Admin
 */
const createDoctor = async (req, res) => {
  const { name, email, password, specialization, phone, availability, fee } = req.body;

  if (!name || !email || !password || !specialization || !phone || fee === undefined) {
    return res.status(400).json({
      message: 'name, email, password, specialization, phone and fee are required',
    });
  }

  const normalizedEmail = email.toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ message: 'A user with this email already exists' });
  }

  // Create the login account first, then the profile. Roll back the user if the
  // profile fails (local MongoDB is usually standalone, so we avoid transactions).
  let user;
  try {
    user = await User.create({ name, email: normalizedEmail, password, role: 'doctor' });

    const doctor = await Doctor.create({
      userId: user._id,
      name,
      email: normalizedEmail,
      specialization,
      phone,
      availability: Array.isArray(availability) ? availability : [],
      fee,
    });

    return res.status(201).json({ doctor });
  } catch (error) {
    if (user) await User.findByIdAndDelete(user._id); // rollback
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Update a doctor profile
 * @route   PUT /api/doctors/:id
 * @access  Admin
 */
const updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    const { name, specialization, phone, availability, fee } = req.body;
    if (name !== undefined) doctor.name = name;
    if (specialization !== undefined) doctor.specialization = specialization;
    if (phone !== undefined) doctor.phone = phone;
    if (availability !== undefined) {
      doctor.availability = Array.isArray(availability) ? availability : doctor.availability;
    }
    if (fee !== undefined) doctor.fee = fee;

    await doctor.save();

    // Keep the linked user's name in sync.
    if (name !== undefined) {
      await User.findByIdAndUpdate(doctor.userId, { name });
    }

    return res.status(200).json({ doctor });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Delete a doctor and the linked login account
 * @route   DELETE /api/doctors/:id
 * @access  Admin
 */
const deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    await Doctor.findByIdAndDelete(doctor._id);
    await User.findByIdAndDelete(doctor.userId);

    return res.status(200).json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

module.exports = { getDoctors, getDoctor, createDoctor, updateDoctor, deleteDoctor };
