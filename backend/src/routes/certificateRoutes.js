const express = require('express');
const certificateController = require('../controllers/certificateController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// Student's own certificates
router.get('/me', requireAuth, certificateController.getMyCertificates);

// Public verification
router.get('/verify/:code', certificateController.verifyCertificate);

// Organizer issues certificates to event attendees
router.post(
  '/issue/:eventId',
  requireAuth,
  requireRole('ORGANIZER', 'DOMAIN_LEAD', 'ADMIN', 'SUPER_ADMIN'),
  certificateController.issueCertificates
);

module.exports = router;
