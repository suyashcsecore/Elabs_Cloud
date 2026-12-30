const { pool } = require('./db');
const { compose, submit, configured, testAddress, eligible } = require('./certificateMail');
const { composeEvent } = require('./eventMail');
const { open } = require('./registrationReminder');
const pdf = require('./certificatePdf');

// Read live eligibility without claiming or acknowledging production messages.
const candidates = `SELECT * FROM (
  SELECT 'certificate/'||c.id AS key, c.id, 'certificate' AS kind, q.available_at AS due
    ${eligible} AND c.created_at >= $1
  UNION ALL
  SELECT m.kind||'/'||r.id, r.id, m.kind, m.available_at
    FROM event_mail m JOIN registrations r ON r.id=m.registration_id
    JOIN events e ON e.id=r.event_id JOIN users u ON u.id=r.student_id
    WHERE r.created_at >= $1 AND m.available_at<=now() AND m.accepted_at IS NULL
      AND r.status='ACTIVE' AND NOT r.attended AND u.status='ACTIVE' AND u.email=m.recipient
      AND e.status='PUBLISHED' AND e.start_at>now()
      AND (m.kind!='day' OR e.start_at>now()+interval '1 hour')
  UNION ALL
  SELECT 'reminder/'||m.id,m.id,'reminder',m.due FROM registration_reminders m
    JOIN users u ON u.id=m.student_id JOIN events e ON e.id=m.event_id
    WHERE m.claimed IS NULL AND m.due<=now() AND m.due>= $1 + interval '1 hour'
      AND u.status='ACTIVE' AND u.email=m.recipient AND ${open}
) messages WHERE NOT EXISTS (SELECT 1 FROM local_mail_log l WHERE l.mail_key=messages.key)
ORDER BY due LIMIT 5`;

async function build(item, env) {
  if (item.kind === 'certificate') {
    const {rows:[row]} = await pool.query(`SELECT c.*, t.design AS template FROM certificates c
      LEFT JOIN certificate_templates t ON t.id=c.template_id WHERE c.id=$1 AND c.status='VALID'`,[item.id]);
    if (!row) return;
    const payload = compose(row,env);
    payload.attachments = [{filename:'ELabs-certificate.pdf',content:(await pdf(row)).toString('base64')}];
    return payload;
  }
  if (item.kind === 'reminder') {
    const {rows:[event]} = await pool.query(`SELECT e.title,e.id FROM registration_reminders m
      JOIN users u ON u.id=m.student_id JOIN events e ON e.id=m.event_id
      WHERE m.id=$1 AND m.claimed IS NULL AND ${open}`,[item.id]);
    if (!event) return;
    return {from:env.EMAIL_FROM, subject:'Your event registration reminder',
      text:'You asked us to remind you about '+event.title+'. Register here: '+new URL('/events/'+event.id,env.FRONTEND_URL)};
  }
  const {rows:[row]} = await pool.query(`SELECT t.subject,t.body,t.html,t.footer,u.name,e.id event_id,e.title,e.location,e.start_at
    FROM registrations r JOIN users u ON u.id=r.student_id JOIN events e ON e.id=r.event_id
    LEFT JOIN event_reminder_templates t ON t.event_id=e.id AND t.kind=$2
    WHERE r.id=$1 AND r.status='ACTIVE' AND e.status='PUBLISHED' AND NOT r.attended AND e.start_at>now()`,[item.id,item.kind]);
  if (row) return composeEvent({...row,kind:item.kind,recipient:env.EMAIL_TEST_TO},env);
}

async function sendLocal(env = process.env, request = fetch, send = true) {
  if (env.EMAIL_LOCAL_TEST !== 'true' || !configured(env) || !env.EMAIL_FROM ||
      !Number.isFinite(Date.parse(env.EMAIL_LOCAL_SINCE))) throw new Error('Check local test settings.');
  testAddress(env);
  const base = new URL(env.FRONTEND_URL);
  if (!['localhost','127.0.0.1'].includes(base.hostname)) throw new Error('Local mail requires localhost.');
  const local = {...env,CERTIFICATE_PORTAL_URL:base.origin};
  const {rows} = await pool.query(candidates,[env.EMAIL_LOCAL_SINCE]);
  console.log('Local test messages due:', rows.length);
  for (const item of rows) {
    console.log(item.kind);
    if (!send) continue;
    const payload = await build(item,local);
    if (!payload) continue;
    const claim = await pool.query('INSERT INTO local_mail_log(mail_key) VALUES ($1) ON CONFLICT DO NOTHING',[item.key]);
    if (!claim.rowCount) continue;
    const result = await submit(payload,item.key,local,request);
    if (!result.ok) throw new Error('Test send rejected.');
    await pool.query('UPDATE local_mail_log SET accepted_at=now() WHERE mail_key=$1',[item.key]);
  }
}
if (require.main === module) {
  sendLocal(process.env,fetch,process.argv.includes('--send'))
    .catch(err=>{console.error(err.message);process.exitCode=1;}).finally(()=>pool.end());
}
module.exports = { sendLocal };
