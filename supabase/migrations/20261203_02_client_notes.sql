-- Permanent private note a pro keeps on a client (allergies, preferences, "always late"...).
-- A client is identified the same way the Customers page groups bookings:
--   e:<email lowercased>, else p:<phone digits>, else n:<name lowercased>
-- Owner only: a client can never read it.
--
-- Apply with: npx supabase db query --remote -f supabase/migrations/20261203_02_client_notes.sql --yes

CREATE TABLE IF NOT EXISTS public.client_notes (
  profile_id  uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  client_key  text NOT NULL CHECK (char_length(client_key) BETWEEN 3 AND 330),
  note        text NOT NULL CHECK (char_length(note) BETWEEN 1 AND 4000),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (profile_id, client_key)
);

ALTER TABLE public.client_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS client_notes_owner_all ON public.client_notes;
CREATE POLICY client_notes_owner_all ON public.client_notes
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

REVOKE ALL ON public.client_notes FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.client_notes TO authenticated;

-- Rollback: DROP TABLE IF EXISTS public.client_notes;
