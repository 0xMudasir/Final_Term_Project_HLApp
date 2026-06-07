const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { formatMongooseError } = require('../utils/errorResponse');
const notify = require('../utils/notify');

/**
 * Resolve the Patient profile for the logged-in patient user.
 */
const getPatientProfile = (userId) => Patient.findOne({ userId });

/**
 * Resolve the Doctor profile for the logged-in doctor user.
 */
const getDoctorProfile = (userId) => Doctor.findOne({ userId });

/**
 * @desc    Book an appointment
 * @route   POST /api/appointments
 * @access  Patient
 */
const createAppointment = async (req, res) => {
  try {
    const { doctorId, date, time, reason } = req.body;

    if (!date || !time) {
      return res.status(400).json({ message: 'date and time are required' });
    }

    const patient = await getPatientProfile(req.user._id);
    if (!patient) {
      return res
        .status(400)
        .json({ message: 'No patient profile found for this account. Complete your profile first.' });
    }

    // If a doctor was requested, make sure it exists.
    if (doctorId) {
      const doctor = await Doctor.findById(doctorId);
      if (!doctor) {
        return res.status(404).json({ message: 'Requested doctor not found' });
      }
    }

    const appointment = await Appointment.create({
      patientId: patient._id,
      doctorId: doctorId || null,
      date,
      time,
      reason: reason || '',
      status: 'pending',
    });

    // Notify the patient that their request was received.
    await notify({
      userId: req.user._id,
      type: 'appointment',
      message: `Your appointment request for ${date} at ${time} has been submitted and is pending approval.`,
    });

    return res.status(201).json({ appointment });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    List appointments, filtered by the caller's role
 * @route   GET /api/appointments
 * @access  Authenticated (patient: own, doctor: assigned, admin: all)
 */
const getAppointments = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === 'patient') {
      const patient = await getPatientProfile(req.user._id);
      if (!patient) return res.status(200).json({ count: 0, appointments: [] });
      filter.patientId = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await getDoctorProfile(req.user._id);
      if (!doctor) return res.status(200).json({ count: 0, appointments: [] });
      filter.doctorId = doctor._id;
    }
    // admin: no filter -> all appointments

    const appointments = await Appointment.find(filter)
      .populate('patientId', 'name age gender phone')
      .populate('doctorId', 'name specialization fee')
      .sort({ createdAt: -1 });

    return res.status(200).json({ count: appointments.length, appointments });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Approve / reject / complete an appointment and/or assign a doctor
 * @route   PUT /api/appointments/:id/status
 * @access  Admin / Doctor
 */
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, doctorId } = req.body;
    const allowed = ['confirmed', 'rejected', 'completed', 'pending'];

    if (status && !allowed.includes(status)) {
      return res
        .status(400)
        .json({ message: `status must be one of: ${allowed.join(', ')}` });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    // A doctor may only manage appointments assigned to them.
    if (req.user.role === 'doctor') {
      const doctor = await getDoctorProfile(req.user._id);
      if (!doctor || String(appointment.doctorId) !== String(doctor._id)) {
        return res
          .status(403)
          .json({ message: 'You can only manage appointments assigned to you' });
      }
    }

    // Optional doctor assignment (admin assigning a doctor to the appointment).
    if (doctorId !== undefined) {
      if (doctorId) {
        const doctor = await Doctor.findById(doctorId);
        if (!doctor) return res.status(404).json({ message: 'Doctor not found' });
        appointment.doctorId = doctorId;
      } else {
        appointment.doctorId = null;
      }
    }

    // Can't confirm an appointment that has no doctor assigned.
    if (status === 'confirmed' && !appointment.doctorId) {
      return res
        .status(400)
        .json({ message: 'Assign a doctor before confirming the appointment' });
    }

    if (status) appointment.status = status;
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('patientId', 'name age gender phone userId')
      .populate('doctorId', 'name specialization fee');

    // Notify the patient when the status changes to a meaningful state.
    if (status && ['confirmed', 'rejected', 'completed'].includes(status) && populated.patientId) {
      const doctorName = populated.doctorId ? populated.doctorId.name : 'a doctor';
      const messages = {
        confirmed: `Your appointment on ${populated.date} at ${populated.time} has been confirmed with ${doctorName}.`,
        rejected: `Your appointment on ${populated.date} at ${populated.time} has been rejected.`,
        completed: `Your appointment on ${populated.date} at ${populated.time} has been marked as completed.`,
      };
      await notify({
        userId: populated.patientId.userId,
        type: 'appointment',
        message: messages[status],
      });
    }

    return res.status(200).json({ appointment: populated });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

/**
 * @desc    Cancel a pending appointment (patient cancels their own)
 * @route   DELETE /api/appointments/:id
 * @access  Patient
 */
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }
    const patient = await getPatientProfile(req.user._id);
    if (!patient || String(appointment.patientId) !== String(patient._id)) {
      return res.status(403).json({ message: 'You can only cancel your own appointments' });
    }
    if (appointment.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending appointments can be cancelled' });
    }
    await Appointment.findByIdAndDelete(appointment._id);
    return res.status(200).json({ message: 'Appointment cancelled' });
  } catch (error) {
    const { status, message } = formatMongooseError(error);
    return res.status(status).json({ message });
  }
};

module.exports = { createAppointment, getAppointments, updateAppointmentStatus, cancelAppointment };
