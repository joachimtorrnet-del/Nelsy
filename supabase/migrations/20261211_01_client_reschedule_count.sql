-- A client can move her own booking from her private link (/manage/<token>, edge function
-- manage-booking). This counts how many times she did, so the function can stop after
-- MAX_CLIENT_MOVES (3, in supabase/functions/_shared/manage-rules.ts).
--
-- Only manage-booking (service role) writes it, in the same guarded UPDATE that changes
-- booking_datetime. Moves made by the pro from her calendar do not count.
-- Existing bookings start at 0. A constant default: no table rewrite, no long lock.
--
-- Nothing else is needed for moving a booking: booking_end_datetime is generated from
-- booking_datetime, the constraint bookings_no_overlap covers UPDATE as well as INSERT, and the
-- trigger trg_waitlist_opening already offers the freed time to the waitlist.
--
-- Apply BEFORE deploying manage-booking (the function also works without the column, but then
-- the limit is not enforced):
--   npx supabase db query --remote -f supabase/migrations/20261211_01_client_reschedule_count.sql --yes

ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS client_reschedule_count integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.bookings.client_reschedule_count IS
  'Times the client moved this booking herself from /manage/<token>. Written by the edge function manage-booking only.';

-- Rollback:
--   ALTER TABLE public.bookings DROP COLUMN IF EXISTS client_reschedule_count;
