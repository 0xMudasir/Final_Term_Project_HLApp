const Treatment = require('../models/Treatment');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const { formatMongooseError } = require('../utils/errorResponse');
const notify = require('../utils/notify');

const getDoctorProfile = (userId) => Doctor.findOne({ userId });
const getPatientProfile = (userId) => Patient.findOne({ userId });

const populateTreatment = (query) =>
  query
    .populate('patientId', 'name age gender phone')
    .populate('doctorId', 'name specialization')
    .populate('appointmentId', 'date time reason status');

/**
 * Ensure the logged-in doctor owns this treatment (admin bypasses the check).
 * Returns an error object { status, message } if not allowed, otherwise null.
 */
const ensureDoctorOwnsTreatment = async (user, treatment) => {
  if (user.role === 'admin') return null;
  const doctor = await getDoctorProfile(user._id);
  if (!doctor || String(treatment.doctorId) !== String(doctor._id)) {
    return { status: 403, message: 'You can only manage your own treatments' };
  }
  return null;
};

/**
 * @desc    Create a treatment record for a confirmed appointment
 * @route   POST /api/treatments
 * @access  Doctor / Admin
 */
const createTreatment = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    if (!appointmentId) {
      return res.status(400).json({ message: 'appointmentId is required' });
    }

    const appointment = await Appointment.findById(appointmentId);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.status !== 'confirmed') {
      return res
        .status(400)
        .json({ message: 'Treatment can only start for a confirmed appointment' });
    }
    if (!appointment.doctorId) {
      return res.status(400).json({ message: 'Appointment has no assigned doctor' });
    }

    // A doctor can only create treatments for appointments assigned to them.
    if (req.user.role === 'doctor') {
      const doctor = await getDoctorProfile(req.user._id);
      if (!doctor || String(appointment.doctorId) !== String(doctor._id)) {
        return res
          .status(403)
          .json({ message: 'This appointment is not assigned to you' });
      }
    }

    const existing = await Treatment.findOne({ appointmentId });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'A treatment already exists for this appointment' });
    }

    const treatment = await Treatment.create({
      appointmentId,
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      status: 'ongoing',
    });

    const populated = await populateTreatment(Treatment.findById(treatment._id));
    return res.status(201).json({ treatment: populated });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    List treatments, filtered by the caller's role
 * @route   GET /api/treatments
 * @access  Authenticated (patient: own, doctor: own, admin: all)
 */
const getTreatments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'patient') {
      const patient = await getPatientProfile(req.user._id);
      if (!patient) return res.status(200).json({ count: 0, treatments: [] });
      filter.patientId = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await getDoctorProfile(req.user._id);
      if (!doctor) return res.status(200).json({ count: 0, treatments: [] });
      filter.doctorId = doctor._id;
    }

    const treatments = await populateTreatment(Treatment.find(filter)).sort({ createdAt: -1 });
    return res.status(200).json({ count: treatments.length, treatments });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Get a single treatment by id
 * @route   GET /api/treatments/:id
 * @access  Authenticated (own record, or admin)
 */
const getTreatment = async (req, res) => {
  try {
    const treatment = await populateTreatment(Treatment.findById(req.params.id));
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }
    return res.status(200).json({ treatment });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Add a checkup / follow-up, or update treatment status
 * @route   PUT /api/treatments/:id
 * @access  Doctor / Admin
 *
 * Body may include any of:
 *   - checkup:  { date, notes, vitals }
 *   - followUp: { date, notes }
 *   - status:   'ongoing' | 'completed'
 */
const updateTreatment = async (req, res) => {
  try {
    const { checkup, followUp, status } = req.body;

    const treatment = await Treatment.findById(req.params.id);
    if (!treatment) {
      return res.status(404).json({ message: 'Treatment not found' });
    }

    const ownErr = await ensureDoctorOwnsTreatment(req.user, treatment);
    if (ownErr) return res.status(ownErr.status).json({ message: ownErr.message });

    if (status) {
      if (!['ongoing', 'completed'].includes(status)) {
        return res.status(400).json({ message: "status must be 'ongoing' or 'completed'" });
      }
      treatment.status = status;
    }

    if (checkup) {
      if (!checkup.date) {
        return res.status(400).json({ message: 'checkup.date is required' });
      }
      treatment.checkups.push({
        date: checkup.date,
        notes: checkup.notes || '',
        vitals: checkup.vitals || '',
      });
    }

    let followUpAdded = false;
    if (followUp) {
      if (!followUp.date) {
        return res.status(400).json({ message: 'followUp.date is required' });
      }
      treatment.followUps.push({ date: followUp.date, notes: followUp.notes || '' });
      followUpAdded = true;
    }

    await treatment.save();

    // Notify the patient that a follow-up visit has been scheduled.
    if (followUpAdded) {
      const patient = await Patient.findById(treatment.patientId).select('userId');
      if (patient?.userId) {
        await notify({
          userId: patient.userId,
          type: 'followup',
          message: `A follow-up visit has been scheduled for ${followUp.date}.${followUp.notes ? ' Note: ' + followUp.notes : ''}`,
        });
      }
    }

    const populated = await populateTreatment(Treatment.findById(treatment._id));
    return res.status(200).json({ treatment: populated });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

module.exports = {
  createTreatment,
  getTreatments,
  getTreatment,
  updateTreatment,
};
