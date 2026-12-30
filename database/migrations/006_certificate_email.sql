-- Only new certificates enqueue mail. Existing credentials stay silent.
CREATE TABLE IF NOT EXISTS certificate_email_queue (
  certificate_id UUID PRIMARY KEY REFERENCES certificates(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  available_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  first_attempt TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  failure TEXT,
  provider_id TEXT,
  payload JSONB
);
CREATE INDEX IF NOT EXISTS certificate_email_due ON certificate_email_queue(available_at)
  WHERE sent_at IS NULL AND attempts < 6;

CREATE OR REPLACE FUNCTION enqueue_certificate_email() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO certificate_email_queue(certificate_id, recipient)
  SELECT NEW.id, email FROM users WHERE id = NEW.student_id AND NEW.status = 'VALID';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS certificate_email_created ON certificates;
CREATE TRIGGER certificate_email_created AFTER INSERT ON certificates
FOR EACH ROW EXECUTE FUNCTION enqueue_certificate_email();
