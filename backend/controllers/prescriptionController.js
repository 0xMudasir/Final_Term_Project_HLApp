const Prescription = require('../models/Prescription');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { formatMongooseError } = require('../utils/errorResponse');
const notify = require('../utils/notify');

const getDoctorProfile = (userId) => Doctor.findOne({ userId });
const getPatientProfile = (userId) => Patient.findOne({ userId });

const populatePrescription = (query) =>
  query
    .populate('patientId', 'name age gender phone')
    .populate('doctorId', 'name specialization')
    .populate('appointmentId', 'date time reason status');

/**
 * @desc    Create a prescription for an appointment
 * @route   POST /api/prescriptions
 * @access  Doctor / Admin
 */
const createPrescription = async (req, res) => {
  try {
    const { appointmentId, medications, notes } = req.body;

    if (!appointmentId) {
      return res.status(400).json({ message: 'appointmentId is required' });
    }
    if (!Array.isArray(medications) || medications.length === 0) {
      return res.status(400).json({ message: 'At least one medication is required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    if (appointment.status !== 'confirmed' && appointment.status !== 'completed') {
      return res
        .status(400)
        .json({ message: 'Prescriptions can only be added to a confirmed/completed appointment' });
    }
    if (!appointment.doctorId) {
      return res.status(400).json({ message: 'Appointment has no assigned doctor' });
    }

    // A doctor can only prescribe for appointments assigned to them.
    if (req.user.role === 'doctor') {
      const doctor = await getDoctorProfile(req.user._id);
      if (!doctor || String(appointment.doctorId) !== String(doctor._id)) {
        return res.status(403).json({ message: 'This appointment is not assigned to you' });
      }
    }

    const prescription = await Prescription.create({
      appointmentId,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      medications,
      notes: notes || '',
    });

    // Notify the patient: new prescription + a medication reminder.
    const patient = await Patient.findById(appointment.patientId).select('userId');
    if (patient?.userId) {
      const medList = medications.map((m) => m.name).join(', ');
      await notify({
        userId: patient.userId,
        type: 'prescription',
        message: `A new prescription has been added by your doctor: ${medList}. Please follow the dosage schedule.`,
      });
    }

    const populated = await populatePrescription(Prescription.findById(prescription._id));
    return res.status(201).json({ prescription: populated });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    List prescriptions, filtered by the caller's role
 * @route   GET /api/prescriptions
 * @access  Authenticated (patient: own, doctor: own, admin: all)
 *
 * Optional query: ?appointmentId=... to filter by appointment.
 */
const getPrescriptions = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'patient') {
      const patient = await getPatientProfile(req.user._id);
      if (!patient) return res.status(200).json({ count: 0, prescriptions: [] });
      filter.patientId = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await getDoctorProfile(req.user._id);
      if (!doctor) return res.status(200).json({ count: 0, prescriptions: [] });
      filter.doctorId = doctor._id;
    }

    if (req.query.appointmentId) filter.appointmentId = req.query.appointmentId;

    const prescriptions = await populatePrescription(Prescription.find(filter)).sort({
      date: -1,
    });
    return res.status(200).json({ count: prescriptions.length, prescriptions });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Get a single prescription by id
 * @route   GET /api/prescriptions/:id
 * @access  Authenticated
 */
const getPrescription = async (req, res) => {
  try {
    const prescription = await populatePrescription(Prescription.findById(req.params.id));
    if (!prescription) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    return res.status(200).json({ prescription });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

module.exports = { createPrescription, getPrescriptions, getPrescription };
