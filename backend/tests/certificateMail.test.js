jest.mock('../src/db', () => ({ pool: { query: jest.fn() } }));
const { pool } = require('../src/db');
const { run } = require('../src/certificateMail');

const env = { FRONTEND_URL: 'https://example.org', EMAIL_FROM: 'events@example.org', RESEND_API_KEY: 'mock' };
const row = {
  certificate_id: 'abc', attempts: 1, verification_code: 'ELABS-123',
  recipient: 'student@example.org', recipient_name: 'Student', event_title: 'Workshop',
};
beforeEach(() => jest.resetAllMocks());
afterEach(() => jest.restoreAllMocks());

test('preview reads once without sending or claiming', async () => {
  const request = jest.fn();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  pool.query.mockResolvedValueOnce({ rows: [row] });
  await run(false, env, request);
  expect(request).not.toHaveBeenCalled();
  expect(pool.query).toHaveBeenCalledTimes(1);
  expect(pool.query.mock.calls[0][0]).toMatch(/^SELECT/);
  expect(console.log).toHaveBeenCalledWith(expect.stringContaining('https://example.org/verify/ELABS-123'));
});

test('send requires configuration before claiming', async () => {
  await expect(run(true, {})).rejects.toThrow('RESEND_API_KEY');
  expect(pool.query).not.toHaveBeenCalled();
});

test('retry uses the original payload and key after a temporary failure', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const request = jest.fn().mockResolvedValueOnce({ ok: false, status: 429 })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ id: 'accepted' }) });
  pool.query.mockResolvedValueOnce({ rows: [row] }).mockResolvedValueOnce({}).mockResolvedValueOnce({});
  await run(true, env, request);
  const payload = pool.query.mock.calls[1][1][2];
  expect(pool.query.mock.calls[2][1]).toEqual(['abc', 1, 429]);
  pool.query.mockResolvedValueOnce({ rows: [{ ...row, attempts: 2, payload }] })
    .mockResolvedValueOnce({}).mockResolvedValueOnce({ rows: [] });
  await run(true, { ...env, EMAIL_FROM: 'changed@example.org' }, request);
  expect(request.mock.calls[1][1].body).toEqual(request.mock.calls[0][1].body);
  for (const [, options] of request.mock.calls) {
    expect(options.headers['Idempotency-Key']).toBe('certificate/abc');
  }
  expect(pool.query.mock.calls[4][1]).toEqual(['abc', 2, 'accepted']);
});
test('automatic delivery is opt-in and stops on shutdown', async () => {
  const { startMailWorker } = require('../src/mailWorker');
  jest.useFakeTimers();
  try {
    const deliver = jest.fn().mockResolvedValue(undefined);
    await startMailWorker({}, deliver)();
    expect(deliver).not.toHaveBeenCalled();
    const stop = startMailWorker({ CERTIFICATE_MAIL_ENABLED: 'true' }, deliver);
    await jest.advanceTimersByTimeAsync(60000);
    expect(deliver).toHaveBeenCalledTimes(2);
    await stop();
    await jest.advanceTimersByTimeAsync(60000);
    expect(deliver).toHaveBeenCalledTimes(2);
  } finally {
    jest.useRealTimers();
  }
});
