const certificateService = require('../services/certificateService');

async function getMyNotifications(req, res, next) {
  try {
    const data = await certificateService.getUserNotifications(req.user.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function markAsRead(req, res, next) {
  try {
    const { id } = req.params;
    await certificateService.markNotificationAsRead(id, req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function markAllAsRead(req, res, next) {
  try {
    await certificateService.markAllNotificationsAsRead(req.user.id);
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
};
