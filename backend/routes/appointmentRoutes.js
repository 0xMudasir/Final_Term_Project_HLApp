const express = require('express');
const router = express.Router();
const {
  createAppointment,
  getAppointments,
  updateAppointmentStatus,
  cancelAppointment,
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

// Patients book; everyone sees their own filtered list.
router.post('/', authorize('patient'), createAppointment);
router.get('/', getAppointments);

// Admin / doctor approve, reject, complete, or assign a doctor.
router.put('/:id/status', authorize('admin', 'doctor'), updateAppointmentStatus);

// Patient can cancel their own pending appointment.
router.delete('/:id', authorize('patient'), cancelAppointment);

module.exports = router;
