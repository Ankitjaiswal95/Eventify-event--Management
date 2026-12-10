const express = require('express');
const publicController = require('../controllers/publicController');
const { publicRegistrationLimiter } = require('../middleware/rateLimitMiddleware');

const router = express.Router();

router.get('/events', publicController.listPublicEvents);
router.get('/events/:slug', publicController.getPublicEventBySlug);
router.post(
  '/events/:slug/register',
  publicRegistrationLimiter,
  publicController.registerForEvent
);
router.get('/registrations/:registrationId', publicController.getConfirmationByRegistrationId);

module.exports = router;
