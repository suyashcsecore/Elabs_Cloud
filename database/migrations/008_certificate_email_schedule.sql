ALTER TABLE certificates ADD COLUMN IF NOT EXISTS email_release_at TIMESTAMPTZ;
CREATE OR REPLACE FUNCTION enqueue_certificate_email() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO certificate_email_queue(certificate_id, recipient, available_at)
  SELECT NEW.id, email, coalesce(NEW.email_release_at, now()) FROM users WHERE id = NEW.student_id AND NEW.status = 'VALID';
  RETURN NEW;
END;
$$;

