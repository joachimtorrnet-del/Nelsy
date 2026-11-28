-- Clients cancel or move their own booking from a private link sent by email.
--
-- booking_manage_tokens: one unguessable token per booking. Its own table, not a column on
-- bookings, because bookings has a SELECT policy for clients by email. No policy here at all:
-- only edge functions (service role) read it.
--
-- profiles.client_changes_enabled: the pro can switch this off. The cut-off is the existing
-- profiles.cancellation_hours (default 24). Money is never touched: no automatic refund.
--
-- Apply with: npx supabase db query --remote -f supabase/migrations/20261203_03_client_manage_booking.sql --yes

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS client_changes_enabled boolean NOT NULL DEFAULT true;

CREATE TABLE IF NOT EXISTS public.booking_manage_tokens (
  booking_id  uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE,
  token       uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.booking_manage_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.booking_manage_tokens FROM anon, authenticated;

-- A token for every new booking. It must never be able to fail a booking.
CREATE OR REPLACE FUNCTION public.create_booking_manage_token()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
BEGIN
  BEGIN
    INSERT INTO public.booking_manage_tokens (booking_id) VALUES (NEW.id)
    ON CONFLICT (booking_id) DO NOTHING;
  EXCEPTION WHEN OTHERS THEN
    NULL;
  END;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_booking_manage_token ON public.bookings;
CREATE TRIGGER trg_booking_manage_token
  AFTER INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.create_booking_manage_token();

INSERT INTO public.booking_manage_tokens (booking_id)
SELECT b.id FROM public.bookings b
ON CONFLICT (booking_id) DO NOTHING;

-- Rollback:
--   DROP TRIGGER IF EXISTS trg_booking_manage_token ON public.bookings;
--   DROP FUNCTION IF EXISTS public.create_booking_manage_token();
--   DROP TABLE IF EXISTS public.booking_manage_tokens;
--   ALTER TABLE public.profiles DROP COLUMN IF EXISTS client_changes_enabled;
