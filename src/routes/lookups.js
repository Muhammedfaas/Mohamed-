const express = require('express');
const router = express.Router();
const {
  getBloodGroups,
  getVisitTypes,
  getAppointmentStatuses,
  getPaymentStatuses,
  getDoctors
} = require('../controllers/lookupController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/blood-groups', getBloodGroups);
router.get('/visit-types', getVisitTypes);
router.get('/appointment-statuses', getAppointmentStatuses);
router.get('/payment-statuses', getPaymentStatuses);
router.get('/doctors', getDoctors);

module.exports = router;
