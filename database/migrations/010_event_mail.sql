CREATE TABLE IF NOT EXISTS event_mail (
  registration_id UUID REFERENCES registrations(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('confirmation','day','hour')),
  recipient TEXT NOT NULL,
  available_at TIMESTAMPTZ NOT NULL,
  attempts INT NOT NULL DEFAULT 0,
  accepted_at TIMESTAMPTZ,
  failure TEXT,
  PRIMARY KEY(registration_id,kind)
);
CREATE INDEX IF NOT EXISTS event_mail_pending ON event_mail(available_at) WHERE accepted_at IS NULL;
CREATE OR REPLACE FUNCTION queue_event_mail() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO event_mail(registration_id,kind,recipient,available_at)
  SELECT NEW.id, slot.kind, u.email, coalesce(e.start_at-slot.lead_time,now())
  FROM users u JOIN events e ON e.id=NEW.event_id
  CROSS JOIN (VALUES ('confirmation',NULL::interval),('day',interval '24 hours'),('hour',interval '1 hour')) slot(kind,lead_time)
  WHERE u.id=NEW.student_id AND (slot.lead_time IS NULL OR e.start_at-slot.lead_time > now());
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS registration_mail_created ON registrations;
CREATE TRIGGER registration_mail_created AFTER INSERT ON registrations
FOR EACH ROW WHEN (NEW.status='ACTIVE') EXECUTE FUNCTION queue_event_mail();
CREATE OR REPLACE FUNCTION refresh_event_mail() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  UPDATE event_mail m SET available_at=NEW.start_at -
    CASE m.kind WHEN 'day' THEN interval '24 hours' ELSE interval '1 hour' END
  FROM registrations r WHERE r.id=m.registration_id AND r.event_id=NEW.id
    AND m.kind IN ('day','hour') AND m.attempts=0 AND m.accepted_at IS NULL;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS event_mail_dates ON events;
CREATE TRIGGER event_mail_dates AFTER UPDATE OF start_at ON events
FOR EACH ROW WHEN (OLD.start_at IS DISTINCT FROM NEW.start_at) EXECUTE FUNCTION refresh_event_mail();
