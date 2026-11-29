const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { requireAuth, requireRole } = require('../middleware/auth');

// Student: scan QR token to record attendance
router.post('/check-in', requireAuth, attendanceController.checkIn);

// Organizer / Admin: open live event room, project QR code, view attendees
router.get('/room/:eventId', requireAuth, requireRole('ORGANIZER', 'ADMIN'), attendanceController.openRoom);
router.post('/room/:eventId/refresh-token', requireAuth, requireRole('ORGANIZER', 'ADMIN'), attendanceController.refreshToken);
router.get('/room/:eventId/attendees', requireAuth, requireRole('ORGANIZER', 'ADMIN'), attendanceController.getAttendees);

module.exports = router;
