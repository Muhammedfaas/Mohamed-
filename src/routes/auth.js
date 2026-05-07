const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { login, getProfile, changePassword } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');

// Login
router.post('/login', validate([
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
]), login);

// Get profile (protected)
router.get('/profile', authenticate, getProfile);

// Change password (protected)
router.put('/change-password', authenticate, validate([
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
]), changePassword);

module.exports = router;
