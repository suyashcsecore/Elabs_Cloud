const { pool } = require('./db');
const { configured, submit } = require('./certificateMail');

const open = `e.status='PUBLISHED' AND e.registration_deadline > now()
  AND e.start_at > now()
  AND NOT EXISTS (SELECT 1 FROM registrations r WHERE r.event_id=e.id AND r.student_id=u.id AND r.status='ACTIVE')
  AND e.capacity > (SELECT count(*) FROM registrations r WHERE r.event_id=e.id AND r.status='ACTIVE')`;

async function reminder(req, res, next) {
  try {
    if (process.env.EMAIL_LOCAL_TEST !== 'true' && process.env.REGISTRATION_REMINDERS_ENABLED !== 'true') {
      return res.json({enabled:false});
    }
    const args = [req.params.eventId, req.user.id];
    if (req.method === 'DELETE') {
      await pool.query('DELETE FROM registration_reminders WHERE event_id=$1 AND student_id=$2 AND claimed IS NULL', args);
    }
    if (req.method === 'POST') {
      const result = await pool.query(`INSERT INTO registration_reminders(event_id,student_id,recipient)
        SELECT e.id,u.id,u.email FROM events e CROSS JOIN users u
        WHERE e.id=$1 AND u.id=$2 AND ${open} AND e.registration_deadline > now()+interval '1 hour'
        ON CONFLICT DO NOTHING`, args);
      if (!result.rowCount) return res.status(409).json({error:{message:'Reminder already requested or registration closes too soon.'}});
    }
    const { rows } = await pool.query('SELECT due FROM registration_reminders WHERE event_id=$1 AND student_id=$2 AND claimed IS NULL', args);
    res.json({enabled:true, due: rows[0]?.due || null});
  } catch (err) { next(err); }
}

async function sendReminders(env = process.env) {
  const base = env.CERTIFICATE_PORTAL_URL || env.FRONTEND_URL;
  if (env.EMAIL_LOCAL_TEST === 'true') return;
  if (!configured(env) || !env.EMAIL_FROM || new URL(base).protocol !== 'https:') {
    throw new Error('Configure email credentials and an HTTPS portal for reminders.');
  }
  for (let i = 0; i < 10; i++) {
    const {rows:[row]} = await pool.query(`WITH candidate AS (
      SELECT m.id,e.title,e.id event_id,m.recipient FROM registration_reminders m
      JOIN users u ON u.id=m.student_id JOIN events e ON e.id=m.event_id
      WHERE m.claimed IS NULL AND m.due<=now() AND u.email=m.recipient AND u.status='ACTIVE'
      AND ${open} ORDER BY m.due LIMIT 1 FOR UPDATE OF m SKIP LOCKED
    ) UPDATE registration_reminders m SET claimed=now() FROM candidate WHERE m.id=candidate.id RETURNING candidate.*`);
    if (!row) return;
    const response = await submit({from:env.EMAIL_FROM,to:[row.recipient],
      subject:'Your event registration reminder',
      text:'You asked us to remind you about ' + row.title + '. Register here: ' + new URL('/events/'+row.event_id,base)
    }, 'reminder/'+row.id, env, fetch);
    if (!response.ok) throw new Error('Reminder rejected: '+response.status);
    await pool.query('UPDATE registration_reminders SET sent_at=now() WHERE id=$1',[row.id]);
  }
}
module.exports = { open, reminder, sendReminders };
