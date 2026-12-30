ALTER TABLE event_mail DROP CONSTRAINT IF EXISTS event_mail_kind_check;
ALTER TABLE event_mail ADD CONSTRAINT event_mail_kind_check CHECK (kind IN ('confirmation','day','hour','manual'));
CREATE TABLE IF NOT EXISTS event_reminder_templates (
 event_id UUID REFERENCES events(id) ON DELETE CASCADE,
 kind TEXT CHECK (kind IN ('manual','day','hour')),
 subject TEXT NOT NULL, body TEXT NOT NULL, html BOOLEAN NOT NULL,
 PRIMARY KEY(event_id,kind)
);
