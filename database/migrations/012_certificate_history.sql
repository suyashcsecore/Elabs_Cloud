ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS revoked_by UUID REFERENCES users(id),
  ADD COLUMN IF NOT EXISTS revocation_reason TEXT;
ALTER TABLE certificates DROP CONSTRAINT IF EXISTS certificates_event_id_fkey;
ALTER TABLE certificates ADD CONSTRAINT certificates_event_id_fkey
  FOREIGN KEY(event_id) REFERENCES events(id) ON DELETE RESTRICT;
CREATE OR REPLACE FUNCTION preserve_certificate() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP='DELETE' OR OLD.status='REVOKED' THEN
    RAISE EXCEPTION 'Issued certificates must be retained and revocations are permanent';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS preserve_certificate_history ON certificates;
CREATE TRIGGER preserve_certificate_history BEFORE DELETE OR UPDATE ON certificates
FOR EACH ROW EXECUTE FUNCTION preserve_certificate();
