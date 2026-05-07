const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  getPatientHistory,
  deletePatient
} = require('../controllers/patientController');
const { authenticate } = require('../middleware/auth');
const { isReception, isMedicalStaff } = require('../middleware/rbac');
const validate = require('../middleware/validate');

// All routes require authentication
router.use(authenticate);

// Get all patients (paginated, searchable)
router.get('/', isMedicalStaff, getAllPatients);

// Create new patient (Reception and Admin only)
router.post('/', isReception, validate([
  body('national_id').matches(/^\d{10,15}$/).withMessage('National ID must be 10-15 digits'),
  body('first_name').trim().isLength({ min: 2, max: 50 }).withMessage('First name must be 2-50 characters'),
  body('phone_number').notEmpty().withMessage('Phone number is required'),
  body('gender').isIn(['Male', 'Female']).withMessage('Gender must be Male or Female'),
  body('date_of_birth').isISO8601().withMessage('Valid date of birth is required')
]), createPatient);

// Get single patient
router.get('/:id', isMedicalStaff, getPatientById);

// Update patient (Reception and Admin only)
router.put('/:id', isReception, validate([
  body('first_name').optional().trim().isLength({ min: 2, max: 50 }),
  body('phone_number').optional().notEmpty()
]), updatePatient);

// Get patient history with visits
router.get('/:id/history', isMedicalStaff, getPatientHistory);

// Delete patient (soft delete - Admin only)
router.delete('/:id', isReception, deletePatient);

module.exports = router;
