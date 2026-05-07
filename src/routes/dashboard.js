const express = require('express');
const router = express.Router();
const {
  getDailyStats,
  getRevenueStats,
  getTopChronicConditions,
  getVisitTrends,
  getOverviewStats
} = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');
const { isAdmin, isMedicalStaff } = require('../middleware/rbac');

router.use(authenticate);

// Overview stats (all medical staff)
router.get('/overview', isMedicalStaff, getOverviewStats);

// Daily stats (all medical staff)
router.get('/daily', isMedicalStaff, getDailyStats);

// Visit trends (all medical staff)
router.get('/trends', isMedicalStaff, getVisitTrends);

// Revenue stats (Admin only)
router.get('/revenue', isAdmin, getRevenueStats);

// Chronic conditions stats (Admin and Doctor)
router.get('/conditions', isMedicalStaff, getTopChronicConditions);

module.exports = router;
