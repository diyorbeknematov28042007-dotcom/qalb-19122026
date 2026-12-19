-- Stage 02: server-authenticated private health records and shared couple space.
-- Access is restricted to the backend runtime; RLS reinforces user/couple ownership.
CREATE TABLE IF NOT EXISTS qalb.cycle_settings (
 user_id uuid PRIMARY KEY REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 last_start date NOT NULL,
 cycle_length integer NOT NULL CHECK(cycle_length BETWEEN 15 AND 90),
 period_length integer NOT NULL CHECK(period_length BETWEEN 1 AND 20 AND period_length < cycle_length),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS qalb.daily_logs (
 user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 day date NOT NULL,
 mood text CHECK(mood IN ('calm','energy','happy','low','tired')),
 flow text CHECK(flow IN ('none','start','light','medium','heavy','end')),
 symptoms text[] NOT NULL DEFAULT '{}',
 sleep_hours numeric(3,1) CHECK(sleep_hours BETWEEN 0 AND 24),
 note text CHECK(char_length(note)<=500),
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(user_id,day)
);
CREATE TABLE IF NOT EXISTS qalb.couple_messages (
 id uuid PRIMARY KEY,
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 body text NOT NULL CHECK(char_length(body) BETWEEN 1 AND 1000),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS couple_messages_recent_idx ON qalb.couple_messages(couple_id,created_at DESC,id);
CREATE TABLE IF NOT EXISTS qalb.couple_wishes (
 id uuid PRIMARY KEY,
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 title text NOT NULL CHECK(char_length(title) BETWEEN 1 AND 150),
 completed boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS couple_wishes_recent_idx ON qalb.couple_wishes(couple_id,created_at DESC);
CREATE TABLE IF NOT EXISTS qalb.couple_memories (
 id uuid PRIMARY KEY,
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 title text NOT NULL CHECK(char_length(title) BETWEEN 1 AND 100),
 body text NOT NULL DEFAULT '' CHECK(char_length(body)<=500),
 day date NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS couple_memories_date_idx ON qalb.couple_memories(couple_id,day DESC);
DO $migration$
DECLARE t text;
BEGIN
 FOREACH t IN ARRAY ARRAY['cycle_settings','daily_logs','couple_messages','couple_wishes','couple_memories'] LOOP
  EXECUTE format('ALTER TABLE qalb.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON TABLE qalb.%I FROM PUBLIC',t);
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='qalb_runtime') THEN
   EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON TABLE qalb.%I TO qalb_runtime',t);
  END IF;
  IF t IN ('cycle_settings','daily_logs') THEN
   IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='qalb' AND tablename=t AND policyname='qalb_self') THEN
    EXECUTE format('CREATE POLICY qalb_self ON qalb.%I USING (user_id = nullif(current_setting(''qalb.user_id'',true),'''')::uuid) WITH CHECK (user_id = nullif(current_setting(''qalb.user_id'',true),'''')::uuid)',t);
   END IF;
  ELSE
   IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='qalb' AND tablename=t AND policyname='qalb_member') THEN
    EXECUTE format('CREATE POLICY qalb_member ON qalb.%I USING (EXISTS(SELECT 1 FROM qalb.couple_members m WHERE m.couple_id=%I.couple_id AND m.user_id=nullif(current_setting(''qalb.user_id'',true),'''')::uuid)) WITH CHECK (EXISTS(SELECT 1 FROM qalb.couple_members m WHERE m.couple_id=%I.couple_id AND m.user_id=nullif(current_setting(''qalb.user_id'',true),'''')::uuid))',t,t,t);
   END IF;
  END IF;
 END LOOP;
END
$migration$;
