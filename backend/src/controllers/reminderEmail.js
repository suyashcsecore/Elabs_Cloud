const { configured, submit, testAddress } = require('../certificateMail');
const { query } = require('../db');
const { composeEvent, clean } = require('../eventMail');

module.exports = async function reminderEmail(req,res,next) {
  try {
    const {kind,subject,body,html,preview} = req.body || {};
    const fail = (status,message) => res.status(status).json({error:{message}});
    if (!['day','hour','manual'].includes(kind) || typeof subject !== 'string' ||
        !subject.trim() || subject.length>150 || /[\r\n]/.test(subject) ||
        typeof body !== 'string' || body.length>90000 || typeof html !== 'boolean') {
      return fail(400,'Enter a subject and a message of up to 90,000 characters.');
    }
    if (typeof preview !== 'boolean' && req.body.test !== true) return fail(400,'Choose preview or confirm delivery.');
    const footer = !html || req.body.footer !== false;
    const notices = new Set();
    const content = html ? clean(body.replaceAll('<!--section-->',''),notices) : body;
    if (html && content !== body.replaceAll('<!--section-->','')) notices.add('HTML was normalized. Unsupported attributes, scripts and styles are removed. Review the cleaned source below.');
    if (!/<img\s[^>]*src=/i.test(content) && !content.replace(/<head[\s\S]*?<\/head>/gi,'').replace(/<[^>]*>/g,'').trim()) return fail(400,'Please enter a message.');
    const {rows:[event]} = await query(`SELECT id event_id,title,start_at,location FROM events
      WHERE id=$1 AND (organizer_id=$2 OR $3::boolean) AND status='PUBLISHED' AND start_at>now()`,
      [req.params.id,req.user.id,['ADMIN','SUPER_ADMIN'].includes(req.user.role)]);
    if (!event) return fail(403,'Only the owner or admin can manage upcoming published events.');
    if (preview === true || req.body.test === true) {
      const sample = composeEvent({...event,kind,footer,subject,body:content,html,name:'Sample Student'},process.env);
      if (req.body.test === true) {
        if (!configured(process.env)) return fail(503,'Configure the email sender first.');
        const to = testAddress(process.env);
        const response = await submit({...sample,to:[to],subject:'[Preview] '+sample.subject},
          'preview/'+require('crypto').randomUUID(),process.env,fetch);
        if (!response.ok) return fail(502,'Provider rejected preview.');
        return res.json({message:'Test accepted for EMAIL_TEST_TO.'});
      }
      return res.json({subject:sample.subject,html:sample.html,text:sample.text,filtered:content,notices:[...notices]});
    }
    const {rows:[result]} = await query(`WITH saved AS (
      INSERT INTO event_reminder_templates(event_id,kind,subject,body,html,footer)
      VALUES ($1,$2,$3,$4,$5,$6)
      ON CONFLICT(event_id,kind) DO UPDATE SET subject=excluded.subject,body=excluded.body,html=excluded.html,footer=excluded.footer
      WHERE excluded.kind!='manual' RETURNING event_id
    ), queued AS (
      INSERT INTO event_mail(registration_id,kind,recipient,available_at)
      SELECT r.id,'manual',u.email,now() FROM saved s JOIN registrations r ON r.event_id=s.event_id
      JOIN users u ON u.id=r.student_id WHERE $2='manual' AND r.status='ACTIVE' AND NOT r.attended AND u.status='ACTIVE'
      ON CONFLICT DO NOTHING RETURNING registration_id
    ) SELECT (SELECT count(*) FROM saved)::int AS saved,(SELECT count(*) FROM queued)::int AS total`,
      [event.event_id,kind,subject,content,html,footer]);
    if (!result.saved) return fail(409,'The extra reminder was already queued for this event.');
    res.json({message:kind==='manual' ? 'Queued '+result.total+' reminders.' : 'Saved for upcoming reminders.'});
  } catch(err) { next(err); }
};
