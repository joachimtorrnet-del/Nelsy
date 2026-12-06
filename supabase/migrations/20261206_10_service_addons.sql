-- Add-on options ("extras") on services: nail art, removal, extra length, French tips...
--
--   service_addons       the pro's own library of extras (name, price, extra minutes). Shared:
--                        one extra can be offered on several services.
--   service_addon_links  which services offer which extras.
--   booking_addons       what the client chose, copied at booking time (name, price, minutes),
--                        so a later price change or a deleted extra never changes a past booking.
--
-- bookings gets NO new column: bookings.duration_minutes holds service + extras and
-- bookings.price_total holds service + extras. booking_end_datetime (generated from
-- duration_minutes), the bookings_no_overlap constraint, get_available_slots, the payment
-- ledger and the booking_payments triggers are all unchanged and simply see the longer
-- duration / larger total. With no extra chosen every value is exactly what it was before.
--
-- Extras are never offered on online video services: create-payment-intent rejects them.
--
-- Apply with: npx supabase db query --remote -f supabase/migrations/20261206_10_service_addons.sql --yes

-- ── Library of extras ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.service_addons (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name              text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 80),
  description       text CHECK (description IS NULL OR char_length(description) <= 300),
  price             numeric(10, 2) NOT NULL DEFAULT 0 CHECK (price >= 0 AND price <= 100000),
  duration_minutes  integer NOT NULL DEFAULT 0
                    CHECK (duration_minutes BETWEEN 0 AND 240 AND duration_minutes % 5 = 0),
  active            boolean NOT NULL DEFAULT true,
  display_order     integer NOT NULL DEFAULT 0,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_service_addons_profile ON public.service_addons (profile_id, display_order);

ALTER TABLE public.service_addons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS service_addons_owner_all ON public.service_addons;
CREATE POLICY service_addons_owner_all ON public.service_addons
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- The public booking page lists active extras only (same rule as services_public_read).
DROP POLICY IF EXISTS service_addons_public_read ON public.service_addons;
CREATE POLICY service_addons_public_read ON public.service_addons
  FOR SELECT TO anon, authenticated
  USING (active = true);

REVOKE ALL ON public.service_addons FROM anon;
GRANT SELECT ON public.service_addons TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_addons TO authenticated;

-- ── Which services offer which extras ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.service_addon_links (
  service_id     uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  addon_id       uuid NOT NULL REFERENCES public.service_addons(id) ON DELETE CASCADE,
  profile_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_order  integer NOT NULL DEFAULT 0,
  created_at     timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (service_id, addon_id)
);

CREATE INDEX IF NOT EXISTS idx_service_addon_links_addon ON public.service_addon_links (addon_id);
CREATE INDEX IF NOT EXISTS idx_service_addon_links_profile ON public.service_addon_links (profile_id);

-- A link may only join a service and an extra of the same pro.
CREATE OR REPLACE FUNCTION public.service_addon_links_same_owner()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.services s WHERE s.id = NEW.service_id AND s.profile_id = NEW.profile_id)
     OR NOT EXISTS (SELECT 1 FROM public.service_addons a WHERE a.id = NEW.addon_id AND a.profile_id = NEW.profile_id) THEN
    RAISE EXCEPTION 'service_addon_links: service and extra must belong to the same pro'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.service_addon_links_same_owner() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS service_addon_links_same_owner ON public.service_addon_links;
CREATE TRIGGER service_addon_links_same_owner
  BEFORE INSERT OR UPDATE ON public.service_addon_links
  FOR EACH ROW EXECUTE FUNCTION public.service_addon_links_same_owner();

ALTER TABLE public.service_addon_links ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS service_addon_links_owner_all ON public.service_addon_links;
CREATE POLICY service_addon_links_owner_all ON public.service_addon_links
  FOR ALL TO authenticated
  USING (profile_id = auth.uid())
  WITH CHECK (profile_id = auth.uid());

-- Public read: only links whose extra is active (the services policy already hides inactive services).
DROP POLICY IF EXISTS service_addon_links_public_read ON public.service_addon_links;
CREATE POLICY service_addon_links_public_read ON public.service_addon_links
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.service_addons a WHERE a.id = addon_id AND a.active = true));

REVOKE ALL ON public.service_addon_links FROM anon;
GRANT SELECT ON public.service_addon_links TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.service_addon_links TO authenticated;

-- ── Extras chosen on a booking (snapshot) ─────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.booking_addons (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id        uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  profile_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  addon_id          uuid REFERENCES public.service_addons(id) ON DELETE SET NULL,
  name              text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 80),
  price             numeric(10, 2) NOT NULL CHECK (price >= 0),
  duration_minutes  integer NOT NULL CHECK (duration_minutes BETWEEN 0 AND 240),
  created_at        timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_booking_addons_booking ON public.booking_addons (booking_id);
CREATE INDEX IF NOT EXISTS idx_booking_addons_profile ON public.booking_addons (profile_id);

ALTER TABLE public.booking_addons ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS booking_addons_owner_select ON public.booking_addons;
CREATE POLICY booking_addons_owner_select ON public.booking_addons
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid());

-- Appointments the pro adds by hand: only on her own bookings. Public bookings are written by
-- create-payment-intent (service role).
DROP POLICY IF EXISTS booking_addons_owner_insert ON public.booking_addons;
CREATE POLICY booking_addons_owner_insert ON public.booking_addons
  FOR INSERT TO authenticated
  WITH CHECK (
    profile_id = auth.uid()
    AND EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = booking_id AND b.profile_id = auth.uid())
  );

REVOKE ALL ON public.booking_addons FROM anon;
GRANT SELECT, INSERT ON public.booking_addons TO authenticated;

-- Rollback:
--   DROP TABLE IF EXISTS public.booking_addons;
--   DROP TABLE IF EXISTS public.service_addon_links;
--   DROP FUNCTION IF EXISTS public.service_addon_links_same_owner();
--   DROP TABLE IF EXISTS public.service_addons;
