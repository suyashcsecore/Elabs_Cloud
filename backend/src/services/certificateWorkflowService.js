const { query } = require('../db');
const { AppError } = require('../middleware/errorHandler');

/**
 * Service managing Certificates & In-App Notifications
 */

// 1. Issue certificates to verified event attendees
async function issueEventCertificates(eventId, actor, template, replace = false, rolls = {}, emailAt = null) {
  if (emailAt !== null && (typeof emailAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(emailAt) ||
      !(Date.parse(emailAt) > Date.now()))) {
    throw new AppError('Choose a future email time.', 400, 'INVALID_EMAIL_TIME');
  }
  const { rows: [event] } = await query(
    'SELECT organizer_id FROM events WHERE id = $1', [eventId]
  );
  if (!event) throw new AppError('Event not found.', 404, 'EVENT_NOT_FOUND');
  const admin = ['ADMIN', 'SUPER_ADMIN'].includes(actor.role);
  if (!admin && event.organizer_id !== actor.id) {
    throw new AppError('Only the event owner can issue certificates.', 403, 'FORBIDDEN');
  }

  // Issue and notify atomically. Concurrent requests only notify for new rows.
  if (template != null) {
    const { image, fields } = template;
    const allowed = ['name','event','date','roll','location','code'];
    if (typeof image !== 'string' || image.length > 2800000 ||
        !/^data:image\/(png|jpeg);base64,(iVBORw0KGgo|\/9j\/)[A-Za-z0-9+/]+=*$/.test(image) ||
        !fields?.name || !fields.event || !fields.code ||
        Object.entries(fields).some(([key,f]) => !allowed.includes(key) || !f ||
          (f.font !== undefined && !['serif','sans','mono','italic'].includes(f.font)) ||
          ![f.x,f.y,f.size].every(Number.isInteger) || f.x < 5 || f.x > 95 ||
          f.y < 5 || f.y > 95 || f.size < 1 || f.size > 10 ||
          !/^#[a-f0-9]{6}$/i.test(f.color)) ||
        !rolls || typeof rolls !== 'object' || Array.isArray(rolls) ||
        Object.values(rolls).some(v => typeof v !== 'string' || !/^[\w-]{1,30}$/.test(v))) {
      throw new AppError('Check the uploaded image, field positions and roll numbers.', 400, 'INVALID_TEMPLATE');
    }
    template = { image, fields };
  }
  const update = replace === true && template != null;
  const result = await query(
    `WITH design AS (
       INSERT INTO certificate_templates(event_id, design)
       SELECT $1::uuid, $4::jsonb WHERE $4::jsonb IS NOT NULL
         AND EXISTS (
           SELECT 1 FROM registrations r JOIN events e ON e.id = r.event_id
           WHERE r.event_id = $1 AND r.attended AND r.status = 'ACTIVE'
             AND (e.organizer_id = $2 OR $3::boolean)
             AND ($5::boolean OR NOT EXISTS (SELECT 1 FROM certificates c WHERE c.event_id = r.event_id AND c.student_id = r.student_id))
         )
       RETURNING id
     ), eligible AS (
       SELECT e.id AS event_id, u.id AS student_id, u.name, e.title,
         jsonb_build_object('date', to_char(e.start_at AT TIME ZONE 'Asia/Kolkata','DD Mon YYYY'),
           'location', e.location, 'roll', coalesce($6::jsonb ->> u.id::text,
           substring(lower(u.email) from '^([0-9]+)@kiit[.]ac[.]in$'))) AS details
       FROM registrations r JOIN users u ON u.id = r.student_id JOIN events e ON e.id = r.event_id
       WHERE e.id = $1 AND r.attended AND r.status = 'ACTIVE'
         AND (e.organizer_id = $2 OR $3::boolean)
     ), revised AS (
       UPDATE certificates c SET template_id = design.id, details = a.details
       FROM eligible a CROSS JOIN design
       WHERE $5 AND c.event_id=a.event_id AND c.student_id=a.student_id AND c.status='VALID'
       RETURNING c.id
     ), issued AS (
       INSERT INTO certificates (event_id, student_id, verification_code, recipient_name, event_title, issued_by, template_id, details, email_release_at)
       SELECT event_id, student_id, 'ELABS-' || upper(replace(gen_random_uuid()::text, '-', '')),
              name, title, $2, (SELECT id FROM design), details, $7::timestamptz FROM eligible
       ON CONFLICT (event_id, student_id) DO NOTHING
       RETURNING *
     ), notified AS (
       INSERT INTO notifications (user_id, type, title, message, link)
       SELECT student_id, 'CERTIFICATE_ISSUED', 'Participation certificate issued',
              'Your certificate for ' || event_title || ' is ready.', '/my-certificates'
       FROM issued
     )
     SELECT to_jsonb(issued) AS certificate, false AS revised FROM issued
     UNION ALL SELECT NULL::jsonb, true FROM revised`, [eventId, actor.id, admin, template ?? null, update, rolls, emailAt]
  );
  const certificates = result.rows.filter((row) => !row.revised).map((row) => row.certificate);
  return { totalIssued: certificates.length, totalUpdated: result.rows.length - certificates.length, certificates };
}

// 2. Get certificates for authenticated student
async function getStudentCertificates(studentId) {
  const res = await query(
    `SELECT c.id, c.event_id, c.verification_code, c.recipient_name, c.event_title, 
            c.issue_date, c.status, c.created_at, e.category, e.location, c.details, t.design AS template
     FROM certificates c
     LEFT JOIN certificate_templates t ON t.id = c.template_id
     JOIN events e ON c.event_id = e.id
     WHERE c.student_id = $1
     ORDER BY c.created_at DESC`,
    [studentId]
  );
  return res.rows;
}

// 3. Public certificate verification
async function verifyCertificate(verificationCode) {
  if (typeof verificationCode !== 'string' || !verificationCode.trim()) {
    throw new AppError('Verification code is required.', 400, 'VALIDATION_ERROR');
  }

  const res = await query(
    `SELECT c.id, c.verification_code, c.recipient_name, c.event_title, c.issue_date, c.status, c.created_at,
            e.category, e.start_at, e.end_at, e.location
     FROM certificates c
     JOIN events e ON c.event_id = e.id
     WHERE c.verification_code IN ($1::text, upper($1::text))
     ORDER BY (c.verification_code = $1::text) DESC
     LIMIT 1`,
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
