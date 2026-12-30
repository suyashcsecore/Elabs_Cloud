const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { validate } = require('../middleware/validate');
const {
  createEventSchema,
  updateEventSchema,
  listEventsQuerySchema,
} = require('../controllers/eventValidation');
const { requireAuth, requireRole } = require('../middleware/auth');
const { optionalAuth } = require('../middleware/optionalAuth');
const registrationController = require('../controllers/registrationController');
const participantController = require('../controllers/participantController');
const reminderEmail = require('../controllers/reminderEmail');
const { reminder } = require('../registrationReminder');

// ----------------------------------------------------------------------------
// Public/Student Endpoints
// ----------------------------------------------------------------------------
router.get('/', optionalAuth, validate(listEventsQuerySchema, 'query'), eventController.getEvents);
router.get('/:id', optionalAuth, eventController.getEvent);
router.post('/:id/reminder-email', requireAuth, requireRole('ORGANIZER', 'ADMIN', 'SUPER_ADMIN'),
  (req, res, next) => {
    if (process.env.EVENT_MAIL_ENABLED !== 'true' && process.env.EMAIL_LOCAL_TEST !== 'true') {
      return res.status(503).json({ error: { message: 'Event email is disabled.' } });
    }
    return reminderEmail(req, res, next);
  });
router.route('/:eventId/reminder')
  .get(requireAuth, requireRole('STUDENT'), reminder)
  .post(requireAuth, requireRole('STUDENT'), reminder)
  .delete(requireAuth, requireRole('STUDENT'), reminder);

// ----------------------------------------------------------------------------
// Organizer / Admin Endpoints (requireRole ORGANIZER or ADMIN)
// ----------------------------------------------------------------------------
router.post(
  '/',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  validate(createEventSchema, 'body'),
  eventController.createEvent
);

router.put(
  '/:id',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  validate(updateEventSchema, 'body'),
  eventController.updateEvent
);

router.post(
  '/:id/publish',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  eventController.publishEvent
);

router.post(
  '/:id/cancel',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  eventController.cancelEvent
);

// ----------------------------------------------------------------------------
// Student Registration Actions
// ----------------------------------------------------------------------------
router.post(
  '/:eventId/registrations',
  requireAuth,
  requireRole('STUDENT'),
  registrationController.registerForEvent
);

router.delete(
  '/:eventId/registrations/me',
  requireAuth,
  requireRole('STUDENT'),
  registrationController.cancelRegistration
);

// ----------------------------------------------------------------------------
// Organizer Participant Management & CSV Export
// ----------------------------------------------------------------------------
router.get(
  '/:eventId/registrations',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  participantController.getEventParticipants
);

router.get(
  '/:eventId/registrations/export',
  requireAuth,
  requireRole('ORGANIZER', 'ADMIN'),
  participantController.exportEventParticipantsCSV
);

module.exports = router;
