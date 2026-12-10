const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { protect, requireRole } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, requireRole('organization'));

router.get('/stats', dashboardController.getDashboardStats);
router.get('/recent-registrations', dashboardController.getRecentRegistrations);

module.exports = router;
