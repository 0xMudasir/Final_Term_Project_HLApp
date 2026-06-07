const mongoose = require('mongoose');

const checkupSchema = new mongoose.Schema(
  {
    date: { type: String, required: [true, 'Checkup date is required'] },
    notes: { type: String, trim: true, default: '' },
    // Free-text vitals, e.g. "BP 120/80, Temp 98.6F, Pulse 72".
    vitals: { type: String, trim: true, default: '' },
  },
  { _id: true, timestamps: true }
);

const followUpSchema = new mongoose.Schema(
  {
    date: { type: String, required: [true, 'Follow-up date is required'] },
    notes: { type: String, trim: true, default: '' },
  },
  { _id: true, timestamps: true }
);

const treatmentSchema = new mongoose.Schema(
  {
    appointmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
      required: true,
      unique: true, // one treatment record per appointment
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    status: {
      type: String,
      enum: ['ongoing', 'completed'],
      default: 'ongoing',
    },
    checkups: { type: [checkupSchema], default: [] },
    followUps: { type: [followUpSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Treatment', treatmentSchema);
