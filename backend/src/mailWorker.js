const { run } = require('./certificateMail');

function startMailWorker(env = process.env, deliver = run) {
  const local = env.EMAIL_LOCAL_TEST === 'true';
  const certificates = env.CERTIFICATE_MAIL_ENABLED === 'true';
  const reminders = env.REGISTRATION_REMINDERS_ENABLED === 'true';
  const events = env.EVENT_MAIL_ENABLED === 'true';
  if (!local && !certificates && !reminders && !events) return async () => {};
  async function dispatch() {
    if (local) return require('./localMail').sendLocal(env);
    if (reminders) {
      await require('./registrationReminder').sendReminders(env)
        .catch(err => console.error('Registration reminder:', err.message));
    }
    if (events) {
      await require('./eventMail').sendEventMail(env)
        .catch(err => console.error('Event mail:', err.message));
    }
    if (certificates) await deliver(true, env);
  }

  let stopped = false;
  let timer;
  let pending;
  function tick() {
    pending = dispatch()
      .catch(error => console.error('Certificate worker:', error.message))
      .finally(() => {
        if (!stopped) timer = setTimeout(tick, 60000);
      });
  }
  tick();
  return async () => {
    stopped = true;
    clearTimeout(timer);
    await pending;
  };
}

module.exports = { startMailWorker };
