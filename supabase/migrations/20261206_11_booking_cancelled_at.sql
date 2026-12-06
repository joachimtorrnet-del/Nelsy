-- When a booking was cancelled, and by whom.
--
--   bookings.cancelled_at  set automatically the first time status becomes 'cancelled'
--   bookings.cancelled_by  'client' | 'pro' | 'system'; written by the cancellation paths in a
--                          later change (NULL until then, and for cancellations made before this).
--
-- Groundwork for late-cancellation rules. Nothing reads these columns yet. The trigger only
-- fills the new column: status, the overlap constraint and every payment path are unchanged.
--
-- Apply with: npx supabase db query --remote -f supabase/migrations/20261206_11_booking_cancelled_at.sql --yes

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS cancelled_at timestamptz,
  ADD COLUMN IF NOT EXISTS cancelled_by text;

ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_cancelled_by_check;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_cancelled_by_check
  CHECK (cancelled_by IS NULL OR cancelled_by IN ('client', 'pro', 'system'));

CREATE OR REPLACE FUNCTION public.bookings_set_cancelled_at()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
BEGIN
  IF NEW.status = 'cancelled' AND OLD.status IS DISTINCT FROM 'cancelled' AND NEW.cancelled_at IS NULL THEN
    NEW.cancelled_at := now();
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.bookings_set_cancelled_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS bookings_set_cancelled_at ON public.bookings;
CREATE TRIGGER bookings_set_cancelled_at
  BEFORE UPDATE OF status ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.bookings_set_cancelled_at();

-- Rollback:
--   DROP TRIGGER IF EXISTS bookings_set_cancelled_at ON public.bookings;
--   DROP FUNCTION IF EXISTS public.bookings_set_cancelled_at();
--   ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_cancelled_by_check;
--   ALTER TABLE public.bookings DROP COLUMN IF EXISTS cancelled_by;
--   ALTER TABLE public.bookings DROP COLUMN IF EXISTS cancelled_at;
