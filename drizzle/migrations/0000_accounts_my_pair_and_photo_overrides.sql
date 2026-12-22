CREATE TABLE public.my_pairs (
  user_id uuid PRIMARY KEY DEFAULT auth.uid(),
  pair_id text NOT NULL CHECK (pair_id ~ '^[0-9]{4}$'),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.my_pairs TO authenticated;
GRANT ALL ON public.my_pairs TO service_role;
ALTER TABLE public.my_pairs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own pair: read" ON public.my_pairs FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own pair: insert" ON public.my_pairs FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own pair: update" ON public.my_pairs FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own pair: delete" ON public.my_pairs FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.photo_overrides (
  edition_id text NOT NULL CHECK (edition_id ~ '^[0-9]{4}$'),
  kind text NOT NULL CHECK (kind IN ('main', 'heel-tab', 'symbol', 'lace-tag')),
  path text NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (edition_id, kind)
);
GRANT SELECT ON public.photo_overrides TO authenticated;
GRANT ALL ON public.photo_overrides TO service_role;
ALTER TABLE public.photo_overrides ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in people read photo overrides" ON public.photo_overrides FOR SELECT TO authenticated USING (true);