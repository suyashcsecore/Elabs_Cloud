const crypto = require('crypto');
const { query } = require('../db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Service managing Certificates & In-App Notifications
 */

// 1. Issue certificates to verified event attendees
async function issueEventCertificates(eventId, issuedByUserId) {
  // Check event exists
  const eventRes = await query('SELECT id, title FROM events WHERE id = $1', [eventId]);
  if (eventRes.rowCount === 0) {
    throw new AppError('Event not found.', 404, 'EVENT_NOT_FOUND');
  }
  const event = eventRes.rows[0];

  // Find all students who attended the event
  const attendeesRes = await query(
    `SELECT r.student_id, u.name as student_name
     FROM registrations r
     JOIN users u ON r.student_id = u.id
     WHERE r.event_id = $1 AND r.attended = true`,
    [eventId]
  );

  if (attendeesRes.rowCount === 0) {
    throw new AppError('No verified attendees found for this event to issue certificates.', 400, 'NO_ATTENDEES');
  }

  const issued = [];
  for (const attendee of attendeesRes.rows) {
    // Generate unique verification code e.g. ELABS-2026-XXXX-XXXX
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    const verificationCode = `ELABS-${new Date().getFullYear()}-${randomHex}`;

    try {
      const certRes = await query(
        `INSERT INTO certificates (event_id, student_id, verification_code, recipient_name, event_title, issued_by)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (event_id, student_id) 
         DO UPDATE SET updated_at = CURRENT_TIMESTAMP
         RETURNING *`,
        [eventId, attendee.student_id, verificationCode, attendee.student_name, event.title, issuedByUserId]
      );

      // Create in-app notification for the student
      await query(
        `INSERT INTO notifications (user_id, type, title, message, link)
         VALUES ($1, 'CERTIFICATE_ISSUED', $2, $3, $4)`,
        [
          attendee.student_id,
          'Certificate of Participation Issued!',
          `Your official certificate for "${event.title}" is now available.`,
          '/my-certificates',
        ]
      );

      issued.push(certRes.rows[0]);
    } catch (err) {
      console.error('Error issuing certificate for attendee:', attendee.student_id, err);
    }
  }

  return { totalIssued: issued.length, certificates: issued };
}

// 2. Get certificates for authenticated student
async function getStudentCertificates(studentId) {
  const res = await query(
    `SELECT c.id, c.event_id, c.verification_code, c.recipient_name, c.event_title, 
            c.issue_date, c.status, c.created_at, e.category, e.location
     FROM certificates c
     JOIN events e ON c.event_id = e.id
     WHERE c.student_id = $1
     ORDER BY c.created_at DESC`,
    [studentId]
  );
  return res.rows;
}

// 3. Public certificate verification
async function verifyCertificate(verificationCode) {
  if (!verificationCode) {
    throw new AppError('Verification code is required.', 400, 'VALIDATION_ERROR');
  }

  const res = await query(
    `SELECT c.id, c.verification_code, c.recipient_name, c.event_title, c.issue_date, c.status, c.created_at,
            e.category, e.start_at, e.end_at, e.location
     FROM certificates c
     JOIN events e ON c.event_id = e.id
     WHERE c.verification_code = $1`,
    [verificationCode.trim()]
  );

  if (res.rowCount === 0) {
    throw new AppError('Certificate not found or verification code is invalid.', 404, 'CERTIFICATE_NOT_FOUND');
  }

  return res.rows[0];
}

// 4. Notifications
async function getUserNotifications(userId) {
  const res = await query(
    `SELECT id, type, title, message, link, is_read, created_at
     FROM notifications
     WHERE user_id = $1
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );

  const unreadCountRes = await query(
    `SELECT COUNT(*)::int as count FROM notifications WHERE user_id = $1 AND is_read = false`,
    [userId]
  );

  return {
    notifications: res.rows,
    unreadCount: unreadCountRes.rows[0].count,
  };
}

async function markNotificationAsRead(notificationId, userId) {
  await query(
    `UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2`,
    [notificationId, userId]
  );
  return { success: true };
}

async function markAllNotificationsAsRead(userId) {
  await query(
    `UPDATE notifications SET is_read = true WHERE user_id = $1`,
    [userId]
  );
  return { success: true };
}

module.exports = {
  issueEventCertificates,
  getStudentCertificates,
  verifyCertificate,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
