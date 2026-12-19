-- Stage 04–05: consent-based relationship check-ins, shared calendar, photo album and games.
CREATE TABLE IF NOT EXISTS qalb.couple_checkins (
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 day date NOT NULL,
 mood text NOT NULL CHECK(mood IN ('calm','happy','tired','low','stressed')),
 need text NOT NULL CHECK(need IN ('listen','space','hug','talk','help','none')),
 shared boolean NOT NULL DEFAULT false,
 PRIMARY KEY(couple_id,user_id,day)
);
CREATE TABLE IF NOT EXISTS qalb.couple_events (
 id uuid PRIMARY KEY,
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 day date NOT NULL,
 title text NOT NULL CHECK(char_length(title) BETWEEN 1 AND 100),
 kind text NOT NULL CHECK(kind IN ('start','milestone','plan')),
 yearly boolean NOT NULL DEFAULT false,
 completed boolean NOT NULL DEFAULT false,
 CHECK(kind='plan' OR NOT completed)
);
CREATE UNIQUE INDEX IF NOT EXISTS couple_events_start_idx ON qalb.couple_events(couple_id) WHERE kind='start';
CREATE INDEX IF NOT EXISTS couple_events_day_idx ON qalb.couple_events(couple_id,day);
CREATE TABLE IF NOT EXISTS qalb.couple_photos (
 id uuid PRIMARY KEY,
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 author_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 day date NOT NULL,
 title text NOT NULL CHECK(char_length(title) BETWEEN 1 AND 100),
 image_data text NOT NULL CHECK(char_length(image_data)<=190000),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS couple_photos_day_idx ON qalb.couple_photos(couple_id,day DESC);
CREATE TABLE IF NOT EXISTS qalb.couple_challenges (
 couple_id uuid PRIMARY KEY REFERENCES qalb.couples(id) ON DELETE CASCADE,
 start_day date NOT NULL,
 created_by uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS qalb.couple_challenge_marks (
 couple_id uuid NOT NULL REFERENCES qalb.couple_challenges(couple_id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 day_index integer NOT NULL CHECK(day_index BETWEEN 1 AND 30),
 PRIMARY KEY(couple_id,user_id,day_index)
);
CREATE TABLE IF NOT EXISTS qalb.couple_game_answers (
 couple_id uuid NOT NULL REFERENCES qalb.couples(id) ON DELETE CASCADE,
 user_id uuid NOT NULL REFERENCES qalb.accounts(id) ON DELETE CASCADE,
 game text NOT NULL CHECK(game IN ('know','match')),
 question integer NOT NULL CHECK(question BETWEEN 0 AND 7),
 answer integer NOT NULL CHECK(answer BETWEEN 0 AND 3),
 guess integer CHECK(guess BETWEEN 0 AND 3),
 CHECK((game='know' AND guess IS NOT NULL) OR (game='match' AND guess IS NULL)),
 PRIMARY KEY(couple_id,user_id,game,question)
);
DO $migration$
DECLARE t text; member_expr text; own_expr text; read_expr text; role_name text;
BEGIN
 FOREACH t IN ARRAY ARRAY['couple_checkins','couple_events','couple_photos','couple_challenges','couple_challenge_marks','couple_game_answers'] LOOP
  EXECUTE format('ALTER TABLE qalb.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON TABLE qalb.%I FROM PUBLIC',t);
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
   IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname=role_name) THEN EXECUTE format('REVOKE ALL ON TABLE qalb.%I FROM %I',t,role_name); END IF;
  END LOOP;
  IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='qalb_runtime') THEN
   EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON TABLE qalb.%I TO qalb_runtime',t);
  END IF;
  member_expr:=format('EXISTS(SELECT 1 FROM qalb.couple_members m WHERE m.couple_id=%I.couple_id AND m.user_id=nullif(current_setting(''qalb.user_id'',true),'''')::uuid)',t);
  own_expr:=member_expr;
  IF t IN ('couple_checkins','couple_challenge_marks','couple_game_answers') THEN own_expr:=member_expr||' AND user_id=nullif(current_setting(''qalb.user_id'',true),'''')::uuid';
  ELSIF t='couple_photos' THEN own_expr:=member_expr||' AND author_id=nullif(current_setting(''qalb.user_id'',true),'''')::uuid';
  ELSIF t='couple_challenges' THEN own_expr:=member_expr||' AND created_by=nullif(current_setting(''qalb.user_id'',true),'''')::uuid';
  END IF;
  read_expr:=member_expr;
  IF t='couple_checkins' THEN read_expr:=member_expr||' AND (shared OR user_id=nullif(current_setting(''qalb.user_id'',true),'''')::uuid)'; END IF;
  IF NOT EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='qalb' AND tablename=t AND policyname='member_read') THEN
   EXECUTE format('CREATE POLICY member_read ON qalb.%I FOR SELECT USING (%s)',t,read_expr);
   EXECUTE format('CREATE POLICY member_write ON qalb.%I FOR ALL USING (%s) WITH CHECK (%s)',t,own_expr,own_expr);
  END IF;
 END LOOP;
END $migration$;
