-- Migration 002: Add Attendance support and Event Room check-in tokens

-- 1. Add attendance status and timestamp to registrations
ALTER TABLE registrations 
ADD COLUMN IF NOT EXISTS attended BOOLEAN NOT NULL DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS attended_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS checked_in_by UUID REFERENCES users(id);

-- 2. Add attendance_secret to events (used to generate & verify event room QR tokens)
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS attendance_token VARCHAR(100),
ADD COLUMN IF NOT EXISTS is_room_active BOOLEAN NOT NULL DEFAULT FALSE;

-- Ensure an index on event attendance lookup
CREATE INDEX IF NOT EXISTS idx_registrations_attended ON registrations(event_id, attended);
