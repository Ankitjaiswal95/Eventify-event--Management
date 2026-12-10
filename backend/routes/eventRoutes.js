const express = require('express');
const eventController = require('../controllers/eventController');
const participantController = require('../controllers/participantController');
const {
  protect,
  requireRole,
  verifyEventOwnership,
} = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect, requireRole('organization'));

router.post(
  '/',
  upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  eventController.createEvent
);

router.get('/', eventController.getEvents);

router.get('/:id', verifyEventOwnership, eventController.getEventById);

router.put(
  '/:id',
  verifyEventOwnership,
  upload.fields([
    { name: 'banner', maxCount: 1 },
    { name: 'logo', maxCount: 1 },
  ]),
  eventController.updateEvent
);

router.delete('/:id', verifyEventOwnership, eventController.deleteEvent);

router.patch('/:id/publish', verifyEventOwnership, eventController.togglePublishEvent);
router.patch('/:id/close', verifyEventOwnership, eventController.closeOrCancelEvent);

router.put('/:id/landing-page', verifyEventOwnership, eventController.updateLandingPage);
router.put(
  '/:id/registration-form',
  verifyEventOwnership,
  eventController.updateRegistrationForm
);
router.put('/:id/tickets', verifyEventOwnership, eventController.updateTickets);

// Participant management & CSV export (export must precede :registrationId)
router.get(
  '/:id/registrations',
  verifyEventOwnership,
  participantController.getEventRegistrations
);
router.get(
  '/:id/registrations/export',
  verifyEventOwnership,
  participantController.exportRegistrationsCsv
);
router.get(
  '/:id/registrations/:registrationId',
  verifyEventOwnership,
  participantController.getRegistrationDetail
);

module.exports = router;
