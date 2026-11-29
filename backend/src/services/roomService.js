const { query } = require('../db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Service managing Event Rooms, Announcements, Resources, and Live Discussions
 */

// 1. Get or create primary event room
async function getEventRoom(eventId, userId = null) {
  // Check if event exists
  const eventRes = await query(
    `SELECT e.id, e.title, e.description, e.category, e.start_at, e.end_at, e.location, 
            e.status, e.organizer_id, e.attendance_token, e.is_room_active,
            u.name as organizer_name
     FROM events e
     JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [eventId]
  );

  if (eventRes.rowCount === 0) {
    throw new AppError('Event not found.', 404, 'EVENT_NOT_FOUND');
  }

  const event = eventRes.rows[0];

  // Fetch or create event room
  let roomRes = await query('SELECT * FROM event_rooms WHERE event_id = $1', [eventId]);
  if (roomRes.rowCount === 0) {
    roomRes = await query(
      `INSERT INTO event_rooms (event_id, title, visibility, is_chat_enabled, is_live)
       VALUES ($1, $2, 'REGISTERED_PARTICIPANTS', true, true)
       RETURNING *`,
      [eventId, `${event.title} - Official Room`]
    );
  }

  const room = roomRes.rows[0];

  // Check user registration status if user provided
  let isRegistered = false;
  let hasAttended = false;
  if (userId) {
    const regRes = await query(
      `SELECT status, attended FROM registrations WHERE event_id = $1 AND student_id = $2`,
      [eventId, userId]
    );
    if (regRes.rowCount > 0 && regRes.rows[0].status === 'ACTIVE') {
      isRegistered = true;
      hasAttended = !!regRes.rows[0].attended;
    }
  }

  return {
    room,
    event,
    userAccess: {
      isRegistered,
      hasAttended,
      isOrganizer: userId && (userId === event.organizer_id),
    },
  };
}

// 2. Announcements
async function getAnnouncements(eventId) {
  const res = await query(
    `SELECT a.id, a.event_id, a.author_id, a.title, a.content, a.priority, a.created_at,
            u.name as author_name, u.role as author_role
     FROM announcements a
     JOIN users u ON a.author_id = u.id
     WHERE a.event_id = $1
     ORDER BY a.created_at DESC`,
    [eventId]
  );
  return res.rows;
}

async function createAnnouncement(eventId, authorId, { title, content, priority = 'NORMAL' }) {
  if (!title || !content) {
    throw new AppError('Announcement title and content are required.', 400, 'VALIDATION_ERROR');
  }

  const res = await query(
    `INSERT INTO announcements (event_id, author_id, title, content, priority)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [eventId, authorId, title.trim(), content.trim(), priority]
  );

  return res.rows[0];
}

// 3. Resources
async function getResources(eventId) {
  const res = await query(
    `SELECT r.id, r.event_id, r.uploaded_by, r.title, r.resource_type, r.url, r.description, r.created_at,
            u.name as uploader_name
     FROM event_resources r
     JOIN users u ON r.uploaded_by = u.id
     WHERE r.event_id = $1
     ORDER BY r.created_at DESC`,
    [eventId]
  );
  return res.rows;
}

async function addResource(eventId, uploadedBy, { title, resource_type = 'LINK', url, description }) {
  if (!title || !url) {
    throw new AppError('Resource title and URL are required.', 400, 'VALIDATION_ERROR');
  }

  const res = await query(
    `INSERT INTO event_resources (event_id, uploaded_by, title, resource_type, url, description)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [eventId, uploadedBy, title.trim(), resource_type, url.trim(), description || null]
  );

  return res.rows[0];
}

// 4. Discussions
async function getDiscussions(eventId, limit = 50) {
  const res = await query(
    `SELECT d.id, d.event_id, d.user_id, d.message, d.parent_id, d.created_at,
            u.name as user_name, u.role as user_role
     FROM event_discussions d
     JOIN users u ON d.user_id = u.id
     WHERE d.event_id = $1
     ORDER BY d.created_at ASC
     LIMIT $2`,
    [eventId, limit]
  );
  return res.rows;
}

async function postDiscussionMessage(eventId, userId, message) {
  if (!message || !message.trim()) {
    throw new AppError('Message cannot be empty.', 400, 'VALIDATION_ERROR');
  }

  const res = await query(
    `INSERT INTO event_discussions (event_id, user_id, message)
     VALUES ($1, $2, $3)
     RETURNING id, event_id, user_id, message, created_at`,
    [eventId, userId, message.trim()]
  );

  // Fetch with user name for immediate UI display
  const rowRes = await query(
    `SELECT d.id, d.event_id, d.user_id, d.message, d.created_at, u.name as user_name, u.role as user_role
     FROM event_discussions d
     JOIN users u ON d.user_id = u.id
     WHERE d.id = $1`,
    [res.rows[0].id]
  );

  return rowRes.rows[0];
}

module.exports = {
  getEventRoom,
  getAnnouncements,
  createAnnouncement,
  getResources,
  addResource,
  getDiscussions,
  postDiscussionMessage,
};
