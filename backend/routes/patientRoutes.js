const express = require('express');
const router = express.Router();
const {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  getMyProfile,
} = require('../controllers/patientController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// All routes require authentication.
router.use(protect);

// A patient can fetch their own profile.
router.get('/me', authorize('patient'), getMyProfile);

// Admin and doctors can view / create patients.
router.get('/', authorize('admin', 'doctor'), getPatients);
router.get('/:id', authorize('admin', 'doctor'), getPatient);
router.post('/', authorize('admin', 'doctor'), createPatient);

// Update / delete are admin-only.
router.put('/:id', authorize('admin'), updatePatient);
router.delete('/:id', authorize('admin'), deletePatient);

module.exports = router;
