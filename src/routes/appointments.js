const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const {
  createAppointment,
  getAllAppointments,
  updateAppointmentStatus,
  getUpcomingAppointments
} = require('../controllers/appointmentController');
const { authenticate } = require('../middleware/auth');
const { isReception, isDoctor, isMedicalStaff } = require('../middleware/rbac');
const validate = require('../middleware/validate');

router.use(authenticate);

// Get all appointments
router.get('/', isMedicalStaff, getAllAppointments);

// Get upcoming appointments
router.get('/upcoming', isMedicalStaff, getUpcomingAppointments);

// Create appointment (Reception only)
router.post('/', isReception, validate([
  body('patient_id').isInt({ min: 1 }).withMessage('Valid patient ID is required'),
  body('doctor_id').isInt({ min: 1 }).withMessage('Valid doctor ID is required'),
  body('scheduled_time').isISO8601().withMessage('Valid scheduled time is required'),
  body('notes').optional().trim()
]), createAppointment);

// Update appointment status (Reception and Doctor)
router.patch('/:id', isMedicalStaff, validate([
  body('status_id').optional().isInt(),
  body('notes').optional().trim()
]), updateAppointmentStatus);

module.exports = router;
