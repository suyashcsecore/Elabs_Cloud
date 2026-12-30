const certificatePdf = require('./certificatePdf');
const { pool } = require('./db');

function compose(row, env) {
  const base = new URL(env.CERTIFICATE_PORTAL_URL || env.FRONTEND_URL || 'http://localhost:5173');
  const verification = new URL('/verify/' + encodeURIComponent(row.verification_code), base);
  return {
    from: env.EMAIL_FROM,
    to: [row.recipient],
    subject: 'Your participation certificate is ready',
    text: [
      'Hi ' + row.recipient_name + ',',
      'Your participation certificate for ' + row.event_title + ' is ready.',
      'View and print your certificate: ' + new URL('/my-certificates', base),
      'Public verification link: ' + verification,
      'ELabs - KIIT',
    ].join('\n\n'),
  };
}

const eligible = `FROM certificate_email_queue q
  JOIN certificates c ON c.id = q.certificate_id
  JOIN users u ON u.id = c.student_id
  WHERE q.sent_at IS NULL AND q.available_at <= now() AND q.attempts < 6
    AND (q.first_attempt IS NULL OR q.first_attempt > now() - interval '23 hours')
    AND c.status = 'VALID' AND u.status = 'ACTIVE' AND u.email = q.recipient`;

function testAddress(env) {
  if (env.NODE_ENV === 'production' || !/^[a-z0-9._%+-]+@[a-z0-9.-]+[.][a-z]{2,}$/i.test(env.EMAIL_TEST_TO || '')) {
    throw new Error('Local mode requires one EMAIL_TEST_TO address outside production.');
  }
  return env.EMAIL_TEST_TO;
}

async function submit(payload, key, env, request) {
  if (env.EMAIL_LOCAL_TEST === 'true') {
    payload = {from:env.EMAIL_FROM, to:[testAddress(env)], subject:'[LOCAL TEST] ' + payload.subject,
      text:payload.text, html:payload.html, attachments:payload.attachments};
    key = 'local-' + key;
  }
  if (env.MAIL_PROVIDER === 'gmail') {
    if (!env.GMAIL_USER || !env.GMAIL_APP_PASSWORD || payload.from !== env.GMAIL_USER) {
      throw new Error('Set GMAIL_USER and GMAIL_APP_PASSWORD and match EMAIL_FROM to GMAIL_USER.');
    }
    const smtp = require('nodemailer').createTransport({
      service: 'gmail',
      auth: { user: env.GMAIL_USER, pass: env.GMAIL_APP_PASSWORD.replace(/\s/g, '') },
      connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 30000,
    });
    const receipt = await smtp.sendMail({
      ...payload,
      attachments: payload.attachments?.map(a => ({...a, encoding:'base64'})),
      messageId: '<' + key.replace('/', '-') + '@gmail.com>',
      disableFileAccess: true, disableUrlAccess: true,
    });
    if (!receipt.accepted.length) throw new Error('Gmail rejected recipient.');
    return { ok: true, json: async () => ({ id: receipt.messageId }) };
  }
  return request('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + env.RESEND_API_KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': key,
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });
}

function configured(env) {
  if (env.MAIL_PROVIDER === 'gmail') {
    return env.GMAIL_USER && env.GMAIL_APP_PASSWORD && env.EMAIL_FROM === env.GMAIL_USER;
  }
  return (!env.MAIL_PROVIDER || env.MAIL_PROVIDER === 'resend') && env.RESEND_API_KEY;
}

async function testInbox(env = process.env, request = fetch) {
  if (!configured(env) || !env.EMAIL_FROM || !/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(env.EMAIL_TEST_TO || '')) {
    throw new Error('Set provider credentials (Gmail app password or RESEND_API_KEY), EMAIL_FROM and one EMAIL_TEST_TO address in backend/.env.');
  }
  const response = await submit({
    from: env.EMAIL_FROM, to: [env.EMAIL_TEST_TO],
    subject: 'ELabs - Certificate delivery test',
    text: 'This is a test of ELabs certificate email delivery. No certificate was issued.',
  }, 'test/' + require('node:crypto').randomUUID(), env, request);
  const data = await response.json();
  if (!response.ok || !data.id) throw new Error('Provider rejected test: ' + (data.message || response.status));
  console.log('Provider accepted test:', data.id);
}

async function run(send, env = process.env, request = fetch) {
  if (send && env.EMAIL_LOCAL_TEST === 'true') {
    return require('./localMail').sendLocal(env, request);
  }
  const portal = env.CERTIFICATE_PORTAL_URL || env.FRONTEND_URL;
  if (send && (!configured(env) || !env.EMAIL_FROM ||
      !portal || new URL(portal).protocol !== 'https:')) {
    throw new Error('Set provider credentials (Gmail app password or RESEND_API_KEY), EMAIL_FROM and an HTTPS FRONTEND_URL before sending.');
  }
  const fields = 'q.certificate_id, q.recipient, q.payload, c.verification_code, c.recipient_name, c.event_title, c.details, c.created_at, (SELECT design FROM certificate_templates WHERE id=c.template_id) AS template';
  if (!send) {
    const { rows } = await pool.query('SELECT ' + fields + ' ' + eligible + ' ORDER BY q.available_at LIMIT 10');
    console.log('Preview only. Eligible messages (up to 10):', rows.length);
    for (const row of rows) console.log((row.payload || compose(row, env)).text);
    return;
  }

  for (let i = 0; i < 25; i++) {
    const { rows: [row] } = await pool.query(
      `WITH candidate AS (
         SELECT ${fields} ${eligible} ORDER BY q.available_at LIMIT 1 FOR UPDATE OF q SKIP LOCKED
       )
       UPDATE certificate_email_queue q SET attempts = q.attempts + 1,
         first_attempt = coalesce(q.first_attempt, now()), available_at = now() + interval '2 minutes'
       FROM candidate WHERE q.certificate_id = candidate.certificate_id
       RETURNING candidate.*, q.attempts`
    );
    if (!row) break;
    const payload = row.payload || compose(row, env);
    const params = [row.certificate_id, row.attempts];
    if (!payload.attachments && (!row.payload || row.attempts === 1)) {
      try {
        const pdf = await certificatePdf(row);
        payload.attachments = [{filename:'ELabs-certificate.pdf', content:pdf.toString('base64')}];
      } catch {
        await pool.query("UPDATE certificate_email_queue SET failure='PDF generation failed' WHERE certificate_id=$1 AND attempts=$2", params);
        continue;
      }
    }
    if (!row.payload || row.attempts === 1) {
      await pool.query('UPDATE certificate_email_queue SET payload=$3 WHERE certificate_id=$1 AND attempts=$2',
        [...params, payload]);
    }
    let response;
    let providerId;
    try {
      response = await submit(payload, 'certificate/' + row.certificate_id, env, request);
      if (response.ok) providerId = (await response.json()).id;
    } catch {
      // An interrupted request may already have been accepted. Reuse the same key.
    }
    if (providerId) {
      await pool.query(`UPDATE certificate_email_queue SET sent_at=now(), payload=NULL, provider_id=$3, failure=NULL
        WHERE certificate_id=$1 AND attempts=$2`, [...params, providerId]);
    } else {
      await pool.query(`UPDATE certificate_email_queue SET failure=$3,
        available_at=now() + interval '1 minute' * power(2, attempts)
        WHERE certificate_id=$1 AND attempts=$2`, [...params, response?.status || 'Network error']);
      console.error('Certificate email failed:', row.certificate_id, response?.status || 'network');
      break;
    }
  }
}

if (require.main === module) {
  const task = process.argv[2] === '--test' ? testInbox() : run(process.argv[2] === '--send');
  task
    .catch(err => {
      console.error(err.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}

module.exports = { testAddress, eligible, run, compose, testInbox, submit, configured };
