CREATE TABLE IF NOT EXISTS local_mail_log (
  mail_key TEXT PRIMARY KEY,
  claimed_at TIMESTAMPTZ DEFAULT now(),
  accepted_at TIMESTAMPTZ
);
