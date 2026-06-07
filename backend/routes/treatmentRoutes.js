const express = require('express');
const router = express.Router();
const {
  createTreatment,
  getTreatments,
  getTreatment,
  updateTreatment,
} = require('../controllers/treatmentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.use(protect);

// Everyone sees their own filtered list; admin sees all.
router.get('/', getTreatments);
router.get('/:id', getTreatment);

// Doctors (and admin) create and update treatment records.
router.post('/', authorize('admin', 'doctor'), createTreatment);
router.put('/:id', authorize('admin', 'doctor'), updateTreatment);

module.exports = router;
