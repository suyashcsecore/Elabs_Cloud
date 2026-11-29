const roomService = require('../services/roomService');
const { AppError } = require('../middleware/errorHandler');

async function getRoomDetails(req, res, next) {
  try {
    const { eventId } = req.params;
    const userId = req.user ? req.user.id : null;
    const result = await roomService.getEventRoom(eventId, userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function getAnnouncements(req, res, next) {
  try {
    const { eventId } = req.params;
    const announcements = await roomService.getAnnouncements(eventId);
    res.json({ announcements });
  } catch (err) {
    next(err);
  }
}

async function createAnnouncement(req, res, next) {
  try {
    const { eventId } = req.params;
    const { title, content, priority } = req.body;
    const announcement = await roomService.createAnnouncement(eventId, req.user.id, {
      title,
      content,
      priority,
    });
    res.status(201).json({ message: 'Announcement posted successfully', announcement });
  } catch (err) {
    next(err);
  }
}

async function getResources(req, res, next) {
  try {
    const { eventId } = req.params;
    const resources = await roomService.getResources(eventId);
    res.json({ resources });
  } catch (err) {
    next(err);
  }
}

async function addResource(req, res, next) {
  try {
    const { eventId } = req.params;
    const { title, resource_type, url, description } = req.body;
    const resource = await roomService.addResource(eventId, req.user.id, {
      title,
      resource_type,
      url,
      description,
    });
    res.status(201).json({ message: 'Resource added successfully', resource });
  } catch (err) {
    next(err);
  }
}

async function getDiscussions(req, res, next) {
  try {
    const { eventId } = req.params;
    const discussions = await roomService.getDiscussions(eventId);
    res.json({ discussions });
  } catch (err) {
    next(err);
  }
}

async function postDiscussion(req, res, next) {
  try {
    const { eventId } = req.params;
    const { message } = req.body;
    const discussion = await roomService.postDiscussionMessage(eventId, req.user.id, message);
    res.status(201).json({ message: 'Message posted', discussion });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getRoomDetails,
  getAnnouncements,
  createAnnouncement,
  getResources,
  addResource,
  getDiscussions,
  postDiscussion,
};
