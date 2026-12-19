-- Stage 03: consent-scoped sharing, wishlist attachments and notification outbox.
ALTER TABLE qalb.couple_members ADD COLUMN IF NOT EXISTS share_logs boolean NOT NULL DEFAULT false;
ALTER TABLE qalb.couple_members ADD COLUMN IF NOT EXISTS share_cycle boolean NOT NULL DEFAULT false;
ALTER TABLE qalb.accounts ADD COLUMN IF NOT EXISTS couple_notifications boolean NOT NULL DEFAULT true;
ALTER TABLE qalb.cycle_settings ADD COLUMN IF NOT EXISTS auto_length boolean NOT NULL DEFAULT true;
ALTER TABLE qalb.couple_wishes ADD COLUMN IF NOT EXISTS link_url text CHECK(link_url IS NULL OR char_length(link_url)<=2000);
ALTER TABLE qalb.couple_wishes ADD COLUMN IF NOT EXISTS image_data text CHECK(image_data IS NULL OR char_length(image_data)<=190000);
ALTER TABLE qalb.couple_memories ADD COLUMN IF NOT EXISTS link_url text CHECK(link_url IS NULL OR char_length(link_url)<=2000);
CREATE TABLE IF NOT EXISTS qalb.notification_outbox (
 id uuid PRIMARY KEY,
 recipient_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 couple_id uuid REFERENCES qalb.couples(id) ON DELETE CASCADE,
 kind text NOT NULL CHECK(kind IN ('message','wishlist','memory','reminder')),
 event_key text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','sending','sent','skipped','failed')),
 attempts integer NOT NULL DEFAULT 0,
 next_attempt timestamptz NOT NULL DEFAULT now(),
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(recipient_id,kind,event_key)
);
CREATE INDEX IF NOT EXISTS notification_outbox_due_idx ON qalb.notification_outbox(next_attempt) WHERE status IN ('pending','sending');
ALTER TABLE qalb.notification_outbox ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE qalb.notification_outbox FROM PUBLIC;
DO $m$
BEGIN
 IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='qalb_runtime') THEN
  GRANT SELECT,INSERT,UPDATE,DELETE ON TABLE qalb.notification_outbox TO qalb_runtime;
  IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='qalb' AND tablename='notification_outbox' AND policyname='runtime_only') THEN
   CREATE POLICY runtime_only ON qalb.notification_outbox TO qalb_runtime USING (true) WITH CHECK (true);
  END IF;
 END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='qalb' AND tablename='cycle_settings' AND policyname='consented_partner_read') THEN
  CREATE POLICY consented_partner_read ON qalb.cycle_settings FOR SELECT USING (EXISTS(SELECT 1 FROM qalb.couple_members owner JOIN qalb.couple_members viewer ON viewer.couple_id=owner.couple_id JOIN qalb.accounts a ON a.id=owner.user_id WHERE owner.user_id=cycle_settings.user_id AND viewer.user_id=nullif(current_setting('qalb.user_id',true),'')::uuid AND viewer.user_id<>owner.user_id AND owner.share_cycle AND a.gender='female'));
 END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='qalb' AND tablename='daily_logs' AND policyname='consented_partner_read') THEN
  CREATE POLICY consented_partner_read ON qalb.daily_logs FOR SELECT USING (EXISTS(SELECT 1 FROM qalb.couple_members owner JOIN qalb.couple_members viewer ON viewer.couple_id=owner.couple_id JOIN qalb.accounts a ON a.id=owner.user_id WHERE owner.user_id=daily_logs.user_id AND viewer.user_id=nullif(current_setting('qalb.user_id',true),'')::uuid AND viewer.user_id<>owner.user_id AND (owner.share_logs OR (owner.share_cycle AND a.gender='female'))));
 END IF;
END $m$;
