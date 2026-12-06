-- Card on file + no-show / late-cancellation fees.
--
-- profiles (the pro's settings; she edits them herself, the CHECKs are the server-side caps):
--   noshow_protection_enabled  ask for a card on pay-on-arrival and deposit offers
--   noshow_fee_type            'percent' (of the booked price) or 'fixed' (studio currency)
--   noshow_fee_value           1..100 for percent, >0..150 for fixed
--   noshow_fee_enabled         a no-show can be charged
--   late_cancel_fee_enabled    a late cancellation can be charged; the window is the existing
--                              profiles.cancellation_hours (same cut-off as client changes)
--
-- booking_guarantees: one row per protected booking (the card, the policy shown, the consent, the fee
-- charge and its dispute). Its own table, not columns on bookings, because pros can UPDATE any column of
-- their bookings and clients can SELECT their bookings by email: this is dispute evidence and must only
-- be written server-side (service role). Pros can read their own rows.
--
-- public_profiles gets the settings the booking page needs to show the policy step, plus
-- noshow_card_required (protection on AND Stripe ready). New columns go last (CREATE OR REPLACE keeps
-- the existing ones). The view stays read-only.
--
-- Requires 20261206_11_booking_cancelled_at.sql (bookings.cancelled_at / cancelled_by).
-- Not wrapped in a transaction on purpose. Apply with:
--   npx supabase db query --remote -f supabase/migrations/20261206_20_no_show_protection.sql --yes

-- ── Settings ──────────────────────────────────────────────────────────────────
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS noshow_protection_enabled boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS noshow_fee_type text NOT NULL DEFAULT 'percent',
  ADD COLUMN IF NOT EXISTS noshow_fee_value numeric(10, 2) NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS noshow_fee_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS late_cancel_fee_enabled boolean NOT NULL DEFAULT true;

ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_noshow_fee_type_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_noshow_fee_type_check
  CHECK (noshow_fee_type IN ('percent', 'fixed'));

-- Never more than 100% of the price, never more than 150 in the studio currency.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_noshow_fee_value_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_noshow_fee_value_check
  CHECK (
    noshow_fee_value > 0
    AND (
      (noshow_fee_type = 'percent' AND noshow_fee_value <= 100 AND noshow_fee_value = trunc(noshow_fee_value))
      OR (noshow_fee_type = 'fixed' AND noshow_fee_value <= 150)
    )
  );

-- Protection on means at least one fee is on.
ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_noshow_some_fee_check;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_noshow_some_fee_check
  CHECK (NOT noshow_protection_enabled OR noshow_fee_enabled OR late_cancel_fee_enabled);

-- ── Card, policy, consent and fee per booking ─────────────────────────────────
CREATE TABLE IF NOT EXISTS public.booking_guarantees (
  booking_id                    uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE,
  profile_id                    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  stripe_account_id             text NOT NULL,
  stripe_customer_id            text NOT NULL,
  stripe_setup_intent_id        text UNIQUE,
  stripe_payment_method_id      text,
  -- Snapshot of the policy shown: fee type/value/amount, window, exact text, consent label, language.
  policy                        jsonb NOT NULL,
  consent_at                    timestamptz,
  consent_ip                    text CHECK (consent_ip IS NULL OR char_length(consent_ip) <= 64),
  consent_user_agent            text CHECK (consent_user_agent IS NULL OR char_length(consent_user_agent) <= 500),
  -- Set by manage-booking when the client cancelled herself with her private link.
  client_cancelled_via_link_at  timestamptz,
  -- The fee charge (one per booking: this row is the lock).
  fee_kind                      text CHECK (fee_kind IS NULL OR fee_kind IN ('no_show_fee', 'late_cancel_fee')),
  fee_amount                    numeric(10, 2) CHECK (fee_amount IS NULL OR (fee_amount > 0 AND fee_amount <= 150)),
  fee_status                    text CHECK (fee_status IS NULL OR fee_status IN ('processing', 'succeeded', 'failed', 'refunded')),
  fee_attempts                  integer NOT NULL DEFAULT 0 CHECK (fee_attempts BETWEEN 0 AND 3),
  fee_payment_intent_id         text UNIQUE,
  fee_failure_code              text,
  fee_failure_message           text,
  fee_charged_at                timestamptz,
  -- Dispute on the fee charge (Connect webhook).
  dispute_id                    text UNIQUE,
  dispute_status                text,
  dispute_reason                text,
  disputed_at                   timestamptz,
  dispute_evidence_staged_at    timestamptz,
  created_at                    timestamptz NOT NULL DEFAULT now(),
  updated_at                    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_booking_guarantees_profile ON public.booking_guarantees (profile_id);
CREATE INDEX IF NOT EXISTS idx_booking_guarantees_disputes ON public.booking_guarantees (profile_id, disputed_at)
  WHERE dispute_id IS NOT NULL;

ALTER TABLE public.booking_guarantees ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS booking_guarantees_owner_select ON public.booking_guarantees;
CREATE POLICY booking_guarantees_owner_select ON public.booking_guarantees
  FOR SELECT TO authenticated
  USING (profile_id = auth.uid());

-- No INSERT / UPDATE / DELETE policy: only edge functions (service role) write here.
REVOKE ALL ON public.booking_guarantees FROM anon, authenticated;
GRANT SELECT ON public.booking_guarantees TO authenticated;

CREATE OR REPLACE FUNCTION public.booking_guarantees_touch()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.booking_guarantees_touch() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS booking_guarantees_touch ON public.booking_guarantees;
CREATE TRIGGER booking_guarantees_touch
  BEFORE UPDATE ON public.booking_guarantees
  FOR EACH ROW EXECUTE FUNCTION public.booking_guarantees_touch();

-- ── Public studio page ────────────────────────────────────────────────────────
-- Previous definition: 20261122_04_studio_background_and_font.sql
CREATE OR REPLACE VIEW public_profiles
  WITH (security_invoker = false)
AS
  SELECT
    id, slug, full_name, salon_name, bio, logo_url, cover_url,
    specialty, location,
    instagram_url, tiktok_url, pinterest_url, website_url,
    color_accent, theme_preset,
    subscription_status, timezone, plan,
    business_currency,
    color_background, font_family,
    noshow_fee_type, noshow_fee_value, noshow_fee_enabled, late_cancel_fee_enabled, cancellation_hours,
    (noshow_protection_enabled AND COALESCE(stripe_onboarding_complete, false) AND stripe_account_id IS NOT NULL)
      AS noshow_card_required
  FROM public.profiles;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER ON public_profiles FROM anon, authenticated;
GRANT SELECT ON public_profiles TO anon, authenticated;

-- Rollback:
--   CREATE OR REPLACE VIEW cannot drop columns: DROP VIEW public_profiles; then re-run the view section of
--   20261122_04_studio_background_and_font.sql (and its REVOKE / GRANT).
--   DROP TABLE IF EXISTS public.booking_guarantees;
--   DROP FUNCTION IF EXISTS public.booking_guarantees_touch();
--   ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_noshow_some_fee_check;
--   ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_noshow_fee_value_check;
--   ALTER TABLE public.profiles DROP CONSTRAINT IF EXISTS profiles_noshow_fee_type_check;
--   ALTER TABLE public.profiles DROP COLUMN IF EXISTS late_cancel_fee_enabled, DROP COLUMN IF EXISTS noshow_fee_enabled,
--     DROP COLUMN IF EXISTS noshow_fee_value, DROP COLUMN IF EXISTS noshow_fee_type, DROP COLUMN IF EXISTS noshow_protection_enabled;
