const express = require('express');
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const { protect, requireRole } = require('../middleware/authMiddleware');
const { authRateLimiter } = require('../middleware/rateLimitMiddleware');
const handleValidationErrors = require('../middleware/validateMiddleware');

const router = express.Router();

router.post(
  '/login',
  authRateLimiter,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  handleValidationErrors,
  adminController.adminLogin
);

router.use(protect, requireRole('admin'));

router.get('/stats', adminController.getPlatformStats);
router.get('/organizations', adminController.getAllOrganizations);
router.patch('/organizations/:id/status', adminController.updateOrganizationStatus);
router.get('/events', adminController.getAllEvents);
router.delete('/events/:id', adminController.removeEvent);

module.exports = router;
