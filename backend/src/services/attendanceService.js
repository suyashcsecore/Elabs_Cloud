const { query, getClient } = require('../db');
const crypto = require('crypto');

/**
 * Generate a unique cryptographically safe room token for an event
 */
const generateRoomToken = () => {
  return crypto.randomBytes(24).toString('hex');
};

/**
 * Open or retrieve the Live Room session for an event
 * Only the event organizer or an admin can open the room
 */
const openEventRoom = async (eventId, organizerId, userRole) => {
  // Check ownership
  const eventRes = await query('SELECT * FROM events WHERE id = $1', [eventId]);
  if (eventRes.rowCount === 0) {
    const error = new Error('Event not found');
    error.status = 404;
    error.code = 'EVENT_NOT_FOUND';
    throw error;
  }

  const event = eventRes.rows[0];
  if (event.organizer_id !== organizerId && userRole !== 'ADMIN') {
    const error = new Error('You do not have permission to manage this event room');
    error.status = 403;
    error.code = 'FORBIDDEN';
    throw error;
  }

  // If token doesn't exist, create one
  let token = event.attendance_token;
  if (!token) {
    token = generateRoomToken();
    await query(
      'UPDATE events SET attendance_token = $1, is_room_active = TRUE WHERE id = $2',
      [token, eventId]
    );
  } else {
    await query('UPDATE events SET is_room_active = TRUE WHERE id = $1', [eventId]);
  }

  // Fetch stats for live room
  const statsRes = await query(
    `SELECT 
      COUNT(*) FILTER (WHERE status = 'ACTIVE') as total_registered,
      COUNT(*) FILTER (WHERE status = 'ACTIVE' AND attended = TRUE) as total_attended
     FROM registrations
     WHERE event_id = $1`,
    [eventId]
  );

  return {
    eventId,
    title: event.title,
    startAt: event.start_at,
    location: event.location,
    attendanceToken: token,
    isRoomActive: true,
    totalRegistered: parseInt(statsRes.rows[0].total_registered, 10),
    totalAttended: parseInt(statsRes.rows[0].total_attended, 10),
  };
};

/**
 * Rotate or refresh QR token to prevent replay / screenshot sharing
 */
const refreshRoomToken = async (eventId, organizerId, userRole) => {
  const eventRes = await query('SELECT organizer_id FROM events WHERE id = $1', [eventId]);
  if (eventRes.rowCount === 0) {
    const error = new Error('Event not found');
    error.status = 404;
    throw error;
  }
  if (eventRes.rows[0].organizer_id !== organizerId && userRole !== 'ADMIN') {
    const error = new Error('Unauthorized');
    error.status = 403;
    throw error;
  }

  const newToken = generateRoomToken();
  await query('UPDATE events SET attendance_token = $1 WHERE id = $2', [newToken, eventId]);
  return { attendanceToken: newToken };
};

/**
 * Record student attendance via QR token scan
 */
const markAttendanceViaQR = async (studentId, eventId, token) => {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    // 1. Verify event and token
    const eventRes = await client.query(
      'SELECT id, title, is_room_active, attendance_token, start_at, end_at FROM events WHERE id = $1',
      [eventId]
    );

    if (eventRes.rowCount === 0) {
      const err = new Error('Event not found');
      err.status = 404;
      err.code = 'EVENT_NOT_FOUND';
      throw err;
    }

    const event = eventRes.rows[0];

    if (!event.is_room_active) {
      const err = new Error('The live attendance room is currently closed for this event.');
      err.status = 400;
      err.code = 'ROOM_CLOSED';
      throw err;
    }

    if (event.attendance_token !== token) {
      const err = new Error('Invalid or expired attendance QR token. Please scan the current code displayed in the event room.');
      err.status = 400;
      err.code = 'INVALID_TOKEN';
      throw err;
    }

    // 2. Verify student registration
    const regRes = await client.query(
      'SELECT id, status, attended, attended_at FROM registrations WHERE student_id = $1 AND event_id = $2 FOR UPDATE',
      [studentId, eventId]
    );

    if (regRes.rowCount === 0 || regRes.rows[0].status !== 'ACTIVE') {
      const err = new Error('You do not hold an active registration for this event. You must register before checking in.');
      err.status = 403;
      err.code = 'NOT_REGISTERED';
      throw err;
    }

    const reg = regRes.rows[0];
    if (reg.attended) {
      await client.query('COMMIT');
      return {
        alreadyMarked: true,
        eventTitle: event.title,
        attendedAt: reg.attended_at,
        message: 'Attendance already recorded!',
      };
    }

    // 3. Mark attended
    const updateRes = await client.query(
      `UPDATE registrations 
       SET attended = TRUE, attended_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING attended_at`,
      [reg.id]
    );

    await client.query('COMMIT');

    return {
      alreadyMarked: false,
      eventTitle: event.title,
      attendedAt: updateRes.rows[0].attended_at,
      message: 'Attendance successfully verified and recorded!',
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Get live attendee list for an event room
 */
const getRoomAttendees = async (eventId, organizerId, userRole) => {
  const eventRes = await query('SELECT organizer_id, title FROM events WHERE id = $1', [eventId]);
  if (eventRes.rowCount === 0) {
    const error = new Error('Event not found');
    error.status = 404;
    throw error;
  }
  if (eventRes.rows[0].organizer_id !== organizerId && userRole !== 'ADMIN') {
    const error = new Error('Unauthorized');
    error.status = 403;
    throw error;
  }

  const attendeesRes = await query(
    `SELECT 
      u.id as user_id,
      u.name,
      u.email,
      r.id as registration_id,
      r.status as registration_status,
      r.attended,
      r.attended_at,
      r.created_at as registered_at
     FROM registrations r
     JOIN users u ON r.student_id = u.id
     WHERE r.event_id = $1 AND r.status = 'ACTIVE'
     ORDER BY r.attended DESC, r.attended_at DESC NULLS LAST, r.created_at ASC`,
    [eventId]
  );

  return {
    eventTitle: eventRes.rows[0].title,
    attendees: attendeesRes.rows,
  };
};

module.exports = {
  openEventRoom,
  refreshRoomToken,
  markAttendanceViaQR,
  getRoomAttendees,
};
