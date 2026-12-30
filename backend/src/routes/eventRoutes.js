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

// ----------------------------------------------------------------------------
// Public/Student Endpoints
// ----------------------------------------------------------------------------
router.get('/', optionalAuth, validate(listEventsQuerySchema, 'query'), eventController.getEvents);
router.post('/:id/reminder-email', requireAuth, requireRole('ORGANIZER','ADMIN','SUPER_ADMIN'),
  require('../controllers/reminderEmail'));
router.get('/activity', requireAuth, requireRole('ADMIN'), async (req, res, next) => {
  try {
    const { query } = require('../db');
    const { rows } = await query(`WITH calendar AS (
      SELECT (now() AT TIME ZONE 'Asia/Kolkata')::date AS today
    ), counts AS (
      SELECT (r.created_at AT TIME ZONE 'Asia/Kolkata')::date AS day, count(*)::int AS total
      FROM registrations r JOIN events e ON e.id=r.event_id CROSS JOIN calendar
      WHERE r.created_at >= ((today-83)::timestamp AT TIME ZONE 'Asia/Kolkata')
        AND r.created_at <= now() AND e.status='PUBLISHED' AND r.status='ACTIVE'
      GROUP BY 1
    )
    SELECT (today-i)::text AS day, coalesce(counts.total,0) AS total
    FROM calendar CROSS JOIN generate_series(83,0,-1) AS days(i)
    LEFT JOIN counts ON counts.day=today-i ORDER BY i DESC`);
    res.json({days:rows});
  } catch (err) { next(err); }
});
router.get('/:id', optionalAuth, eventController.getEvent);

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
const { reminder } = require('../registrationReminder');
router.route('/:eventId/reminder')
  .get(requireAuth, requireRole('STUDENT'), reminder)
  .post(requireAuth, requireRole('STUDENT'), reminder)
  .delete(requireAuth, requireRole('STUDENT'), reminder);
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
