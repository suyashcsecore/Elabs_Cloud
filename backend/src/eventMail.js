const { pool } = require('./db');
const { configured, submit } = require('./certificateMail');

const sanitize = require('sanitize-html');
const tags = ('html head title meta style body main header section article footer address h1 h2 h3 h4 h5 h6 ' +
  'p strong em b i br ul ol li blockquote u table thead tbody tfoot tr td th colgroup col caption ' +
  'div span a img hr center small pre code sup sub font s').split(' ');

function safeCss(css) {
  // Keep inline declarations and responsive rules, exclude external loads and active CSS.
  return !/[<>\@](?!media\b|supports\b)|url\s*\(|expression\s*\(|javascript:|behavior\s*:|binding\s*:|\/\*|image-set\s*\(/i.test(css)
    && !css.includes('\\');
}

function clean(html, notices = new Set()) {
  const full = /<!doctype\s+html|<html[\s>]/i.test(html);
  const markup = sanitize(html, {
    allowedTags:tags, allowVulnerableTags:true,
    allowedAttributes:{'*':['class','id','lang','dir','style','align','valign','width','height','bgcolor','role','title'],
      meta:['charset','name','content'], img:['src','alt','border'],a:['href','target'],
      table:['cellpadding','cellspacing','border'],td:['rowspan','colspan'],th:['colspan','rowspan'],
      font:['face','size','color']},
    allowedSchemes:['https','mailto','tel'], allowProtocolRelative:false,
    parseStyleAttributes:false,
    transformTags:{'*':(tag,attrs)=>{
      if (!tags.includes(tag)) notices.add('Unsupported tag: '+tag);
      if (attrs.style && !safeCss(attrs.style)) {
        delete attrs.style;
        notices.add('Removed an unsafe inline style.');
      }
      for (const key of ['src','href']) {
        if (attrs[key] && !(/^https:\/\//i.test(attrs[key]) || (key==='href' && /^(mailto:|tel:|#)/i.test(attrs[key])))) {
          delete attrs[key];
          notices.add('Removed an unsupported link or image URL.');
        }
      }
      return {tagName:tag,attribs:attrs};
    }},
  }).replace(/<style([^>]*)>([\s\S]*?)<\/style>/gi,(match,attrs,css)=>{
    if (safeCss(css)) return match;
    notices.add('Removed a stylesheet with external imports or unsafe CSS.');
    return '';
  });
  return (full?'<!DOCTYPE html>\n':'') + markup.trim();
}

function composeEvent(row, env) {
  const date = new Date(row.start_at).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short',
  });
  const link = new URL('/events/' + row.event_id, env.CERTIFICATE_PORTAL_URL || env.FRONTEND_URL);
  const confirmation = row.kind === 'confirmation';
  if (!confirmation && row.body) {
    const values = {name: row.name, event: row.title, date: date + ' IST', venue: row.location};
    const fill = (s,html=false) => s.replace(/{{(name|event|date|venue)}}/g, (_,key) =>
      html ? String(values[key]).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;') : values[key]);
    const footer = row.footer !== false;
    const body = fill(row.body,row.html);
    const text = row.html ? sanitize(body.replace(/<br>|<\/p>|<\/li>/gi,'\n'),{allowedTags:[],allowedAttributes:{}})
      .replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&') : body;
    let document;
    if (row.html) {
      document = clean(body);
      if (footer) {
        const extra = '<p><a href="'+link.href+'">Event details</a> &middot; ELabs KIIT</p>';
        document = /<\/body>/i.test(document) ? document.replace(/<\/body>/i,extra+'</body>') : document+extra;
      }
    }
    return {from:env.EMAIL_FROM,to:[row.recipient],subject:fill(row.subject).replace(/[\r\n]/g,' '),
      text:footer ? text+'\n\nEvent details: '+link+'\nELabs KIIT' : text,
      ...(row.html ? {html:document} : {})};
  }
  return {
    from: env.EMAIL_FROM, to: [row.recipient],
    subject: (confirmation ? 'Registration confirmed: ' : 'Event reminder: ') + row.title.replace(/[\r\n]/g,' '),
    text: ['Hi ' + row.name + ',', confirmation ? 'Your seat is confirmed for ' + row.title + '.' :
      'You are registered for ' + row.title + '.', date + ' IST', 'Venue: ' + row.location,
      'Event details and cancellation: ' + link, 'ELabs - KIIT'].join('\n\n'),
  };
}

async function sendEventMail(env = process.env, request = fetch) {
  const portal = env.CERTIFICATE_PORTAL_URL || env.FRONTEND_URL;
  if (env.EMAIL_LOCAL_TEST === 'true') return;
  if (!configured(env) || !env.EMAIL_FROM || !portal || new URL(portal).protocol !== 'https:') {
    throw new Error('Set email credentials and an HTTPS portal before enabling event mail.');
  }
  for (let i = 0; i < 15; i++) {
    const {rows:[row]} = await pool.query(`WITH due AS (
      SELECT m.registration_id,m.kind,m.recipient,t.subject,t.body,t.html,t.footer,u.name,e.title,e.location,e.start_at,e.id event_id
      FROM event_mail m JOIN registrations r ON r.id=m.registration_id
      JOIN users u ON u.id=r.student_id JOIN events e ON e.id=r.event_id
      LEFT JOIN event_reminder_templates t ON t.event_id=e.id AND t.kind=m.kind
      WHERE m.accepted_at IS NULL AND m.attempts<5 AND m.available_at<=now()
        AND r.status='ACTIVE' AND u.status='ACTIVE' AND u.email=m.recipient
        AND e.status='PUBLISHED' AND e.start_at>now() AND NOT r.attended
        AND (m.kind!='day' OR e.start_at>now()+interval '1 hour')
      ORDER BY m.available_at LIMIT 1 FOR UPDATE OF m SKIP LOCKED
    ) UPDATE event_mail m SET attempts=m.attempts+1,available_at=now()+interval '3 minutes'
      FROM due WHERE m.registration_id=due.registration_id AND m.kind=due.kind
      RETURNING due.*,m.attempts`);
    if (!row) return;
    const args = [row.registration_id,row.kind,row.attempts];
    try {
      const result = await submit(composeEvent(row,env), row.kind+'/'+row.registration_id, env, request);
      if (!result.ok) throw new Error('Provider rejected event email');
    } catch (err) {
      await pool.query(`UPDATE event_mail SET failure='Send failed',
        available_at=now()+interval '1 minute'*power(2,attempts)
        WHERE registration_id=$1 AND kind=$2 AND attempts=$3`,args);
      throw err;
    }
    await pool.query(`UPDATE event_mail SET accepted_at=now(),failure=NULL
      WHERE registration_id=$1 AND kind=$2 AND attempts=$3`,args);
  }
}

module.exports = { clean, composeEvent, sendEventMail };
