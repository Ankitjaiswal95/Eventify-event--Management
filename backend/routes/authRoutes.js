const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { protect, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { authRateLimiter } = require('../middleware/rateLimitMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/register',
  authRateLimiter,
  upload.single('logo'),
  [
    body('name').trim().notEmpty().withMessage('Organization name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('description').trim().notEmpty().withMessage('Organization description is required'),
  ],
  handleValidationErrors,
  authController.register
);

router.post(
  '/login',
  authRateLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  authController.login
);

router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);
router.put(
  '/profile',
  protect,
  requireRole('organization'),
  upload.single('logo'),
  authController.updateProfile
);
router.put(
  '/password',
  protect,
  requireRole('organization'),
  authController.updatePassword
);

module.exports = router;
