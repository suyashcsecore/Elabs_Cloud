const express = require('express');
const notificationController = require('../controllers/notificationController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, notificationController.getMyNotifications);
router.patch('/:id/read', requireAuth, notificationController.markAsRead);
router.post('/read-all', requireAuth, notificationController.markAllAsRead);

module.exports = router;
