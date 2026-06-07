const Patient = require('../models/Patient');
const User = require('../models/User');
const { formatMongooseError } = require('../utils/errorResponse');

/**
 * @desc    List all patients
 * @route   GET /api/patients
 * @access  Admin / Doctor
 */
const getPatients = async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });
    return res.status(200).json({ count: patients.length, patients });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Get a single patient by id
 * @route   GET /api/patients/:id
 * @access  Admin / Doctor
 */
const getPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    return res.status(200).json({ patient });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Create a patient (also creates a linked login account)
 * @route   POST /api/patients
 * @access  Admin / Doctor
 */
const createPatient = async (req, res) => {
  const { name, email, password, age, gender, phone, address, bloodGroup, medicalHistory } =
    req.body;

  if (!name || !email || !password || age === undefined || !gender || !phone || !bloodGroup) {
    return res.status(400).json({
      message: 'name, email, password, age, gender, phone and bloodGroup are required',
    });
  }

  const normalizedEmail = email.toLowerCase();
  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    return res.status(409).json({ message: 'A user with this email already exists' });
  }

  let user;
  try {
    user = await User.create({ name, email: normalizedEmail, password, role: 'patient' });

    const patient = await Patient.create({
      userId: user._id,
      name,
      age,
      gender,
      phone,
      address: address || '',
      bloodGroup,
      medicalHistory: Array.isArray(medicalHistory) ? medicalHistory : [],
    });

    return res.status(201).json({ patient });
  } catch (error) {
    if (user) await User.findByIdAndDelete(user._id); // rollback
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Update a patient profile
 * @route   PUT /api/patients/:id
 * @access  Admin
 */
const updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    const { name, age, gender, phone, address, bloodGroup, medicalHistory } = req.body;
    if (name !== undefined) patient.name = name;
    if (age !== undefined) patient.age = age;
    if (gender !== undefined) patient.gender = gender;
    if (phone !== undefined) patient.phone = phone;
    if (address !== undefined) patient.address = address;
    if (bloodGroup !== undefined) patient.bloodGroup = bloodGroup;
    if (medicalHistory !== undefined) {
      patient.medicalHistory = Array.isArray(medicalHistory)
        ? medicalHistory
        : patient.medicalHistory;
    }

    await patient.save();

    if (name !== undefined) {
      await User.findByIdAndUpdate(patient.userId, { name });
    }

    return res.status(200).json({ patient });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Delete a patient and the linked login account
 * @route   DELETE /api/patients/:id
 * @access  Admin
 */
const deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    await Patient.findByIdAndDelete(patient._id);
    await User.findByIdAndDelete(patient.userId);

    return res.status(200).json({ message: 'Patient deleted successfully' });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Get the logged-in patient's own profile
 * @route   GET /api/patients/me
 * @access  Patient
 */
const getMyProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      return res.status(404).json({ message: 'Patient profile not found' });
    }
    return res.status(200).json({ patient });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

module.exports = { getPatients, getPatient, createPatient, updatePatient, deletePatient, getMyProfile };
