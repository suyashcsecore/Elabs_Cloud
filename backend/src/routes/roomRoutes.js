const express = require('express');
const roomController = require('../controllers/roomController');
const { requireAuth, requireRole } = require('../middleware/auth');
const { optionalAuth } = require('../middleware/optionalAuth');

const router = express.Router({ mergeParams: true });

// Room details
router.get('/:eventId/room', optionalAuth, roomController.getRoomDetails);

// Announcements
router.get('/:eventId/announcements', roomController.getAnnouncements);
router.post(
  '/:eventId/announcements',
  requireAuth,
  requireRole('ORGANIZER', 'DOMAIN_LEAD', 'ADMIN', 'SUPER_ADMIN'),
  roomController.createAnnouncement
);

// Resources
router.get('/:eventId/resources', roomController.getResources);
router.post(
  '/:eventId/resources',
  requireAuth,
  requireRole('ORGANIZER', 'DOMAIN_LEAD', 'ADMIN', 'SUPER_ADMIN'),
  roomController.addResource
);

// Discussions
router.get('/:eventId/discussions', optionalAuth, roomController.getDiscussions);
router.post('/:eventId/discussions', requireAuth, roomController.postDiscussion);

module.exports = router;
