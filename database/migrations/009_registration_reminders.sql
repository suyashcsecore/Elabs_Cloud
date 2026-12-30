CREATE TABLE IF NOT EXISTS registration_reminders (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
 recipient TEXT NOT NULL,
 due TIMESTAMPTZ NOT NULL DEFAULT now()+interval '1 hour',
 claimed TIMESTAMPTZ,
 sent_at TIMESTAMPTZ,
 UNIQUE(event_id,student_id)
);
CREATE INDEX IF NOT EXISTS reminder_due ON registration_reminders(due) WHERE claimed IS NULL;
CREATE OR REPLACE FUNCTION clear_registration_reminder() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 DELETE FROM registration_reminders WHERE event_id=NEW.event_id AND student_id=NEW.student_id AND claimed IS NULL;
 RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS clear_reminder ON registrations;
CREATE TRIGGER clear_reminder AFTER INSERT OR UPDATE OF status ON registrations
FOR EACH ROW WHEN (NEW.status='ACTIVE') EXECUTE FUNCTION clear_registration_reminder();
