const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createVisit,
  getAllVisits,
  recordVitals,
  generateBill,
  getVisitById
} = require('../controllers/visitController');
const { authenticate } = require('../middleware/auth');
const { isReception, isDoctor, isMedicalStaff } = require('../middleware/rbac');
const validate = require('../middleware/validate');

router.use(authenticate);

// Get all visits (paginated, filterable)
router.get('/', isMedicalStaff, getAllVisits);

// Create visit (Reception only)
router.post('/', isReception, validate([
  body('patient_id').isInt({ min: 1 }).withMessage('Valid patient ID is required'),
  body('doctor_id').isInt({ min: 1 }).withMessage('Valid doctor ID is required'),
  body('visit_type_id').optional().isInt(),
  body('payment_status_id').optional().isInt()
]), createVisit);

// Get single visit
router.get('/:id', isMedicalStaff, getVisitById);

// Record vitals for a visit (Doctor only)
router.post('/:id/vitals', isDoctor, validate([
  body('blood_pressure').optional().trim(),
  body('temperature').optional().isFloat({ min: 30, max: 45 }),
  body('weight_kg').optional().isFloat({ min: 0, max: 500 }),
  body('height_cm').optional().isFloat({ min: 0, max: 300 }),
  body('heart_rate_bpm').optional().isInt({ min: 30, max: 250 })
]), recordVitals);

// Generate bill for a visit (Reception only)
router.post('/:id/bill', isReception, validate([
  body('service_description').optional().trim(),
  body('total_amount').isFloat({ min: 0 }).withMessage('Total amount must be a positive number'),
  body('discount').optional().isFloat({ min: 0 })
]), generateBill);

module.exports = router;
