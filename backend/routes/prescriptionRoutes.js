const express = require('express');
const router = express.Router();
const {
  createPrescription,
  getPrescriptions,
  getPrescription,
} = require('../controllers/prescriptionController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

// Everyone sees their own filtered list; admin sees all.
router.get('/', getPrescriptions);
router.get('/:id', getPrescription);

// Doctors (and admin) create prescriptions.
router.post('/', authorize('admin', 'doctor'), createPrescription);

module.exports = router;
