-- Booking rules the pro sets herself:
--   buffer_minutes      time kept free before and after each booking (cleaning, running late)
--   min_notice_minutes  how long in advance a client must book
--
-- get_available_slots gets TWO added conditions, both neutral at 0 (the default for everyone):
--   1. a slot must start later than now + min notice (was: later than now)
--   2. a booking blocks its own time plus the buffer on each side (was: its own time only)
-- Everything else in the function is the live definition, unchanged.
-- Previous definition: supabase/migrations/20261202_02_blocked_times.sql
--
-- Apply with: npx supabase db query --remote -f supabase/migrations/20261203_01_booking_rules.sql --yes

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS buffer_minutes integer NOT NULL DEFAULT 0
    CONSTRAINT profiles_buffer_minutes_range CHECK (buffer_minutes BETWEEN 0 AND 120),
  ADD COLUMN IF NOT EXISTS min_notice_minutes integer NOT NULL DEFAULT 0
    CONSTRAINT profiles_min_notice_minutes_range CHECK (min_notice_minutes BETWEEN 0 AND 20160);

CREATE OR REPLACE FUNCTION public.get_available_slots(p_profile_id uuid, p_date date, p_timezone text DEFAULT 'UTC'::text, p_duration_minutes integer DEFAULT 30)
 RETURNS TABLE(slot_time text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_day_of_week  INTEGER;
  v_open_time    TEXT;
  v_close_time   TEXT;
  v_is_closed    BOOLEAN;
  v_slot         TEXT;
  v_slot_ts      TIMESTAMP WITH TIME ZONE;
  v_slot_end_ts  TIMESTAMP WITH TIME ZONE;
  v_h            INTEGER;
  v_m            INTEGER;
  v_close_h      INTEGER;
  v_close_m      INTEGER;
  v_close_mins   INTEGER;   -- close_time in minutes-since-midnight
  v_buffer       INTEGER := 0;  -- minutes she keeps free around each booking
  v_min_notice   INTEGER := 0;  -- minutes of notice she needs before a booking
BEGIN
  -- Validate duration
  IF p_duration_minutes <= 0 THEN
    RAISE EXCEPTION 'get_available_slots: p_duration_minutes must be positive, got %', p_duration_minutes;
  END IF;

  -- Her booking rules. Both are 0 unless she set them, and 0 changes nothing below.
  SELECT COALESCE(p.buffer_minutes, 0), COALESCE(p.min_notice_minutes, 0)
  INTO v_buffer, v_min_notice
  FROM public.profiles p
  WHERE p.id = p_profile_id;
  v_buffer     := COALESCE(v_buffer, 0);
  v_min_notice := COALESCE(v_min_notice, 0);

  -- 1. Day of week in the salon's timezone (0=Sun … 6=Sat)
  SELECT EXTRACT(DOW FROM p_date)::INTEGER
  INTO v_day_of_week;

  -- 2. Check closed_dates
  SELECT EXISTS(
    SELECT 1 FROM public.closed_dates
    WHERE profile_id = p_profile_id
      AND closed_date = p_date
  ) INTO v_is_closed;

  IF v_is_closed THEN
    RETURN;
  END IF;

  -- 3. Fetch availability window for this day of week
  SELECT a.start_time::TEXT, a.end_time::TEXT
  INTO v_open_time, v_close_time
  FROM public.availabilities a
  WHERE a.profile_id = p_profile_id
    AND a.day_of_week = v_day_of_week
    AND a.active = true
  LIMIT 1;

  IF v_open_time IS NULL THEN
    RETURN;
  END IF;

  -- Pre-compute close time in minutes-since-midnight for the end-of-day check
  v_close_h    := EXTRACT(HOUR   FROM v_close_time::TIME)::INTEGER;
  v_close_m    := EXTRACT(MINUTE FROM v_close_time::TIME)::INTEGER;
  v_close_mins := v_close_h * 60 + v_close_m;

  -- 4. Enumerate 30-minute slots within the window
  v_h := EXTRACT(HOUR   FROM v_open_time::TIME)::INTEGER;
  v_m := EXTRACT(MINUTE FROM v_open_time::TIME)::INTEGER;
  -- Round up to nearest 30-minute boundary
  IF v_m > 0 AND v_m < 30 THEN v_m := 30; ELSIF v_m > 30 THEN v_h := v_h + 1; v_m := 0; END IF;

  LOOP
    v_slot := LPAD(v_h::TEXT, 2, '0') || ':' || LPAD(v_m::TEXT, 2, '0');

    -- Exit when slot start is at or past closing, OR when slot + duration exceeds closing
    EXIT WHEN (v_h * 60 + v_m) >= v_close_mins
           OR (v_h * 60 + v_m + p_duration_minutes) > v_close_mins;

    -- Convert slot start to UTC for overlap check
    v_slot_ts    := (p_date::TEXT || ' ' || v_slot)::TIMESTAMP AT TIME ZONE p_timezone;
    v_slot_end_ts := v_slot_ts + make_interval(mins => p_duration_minutes);


    -- Check for conflicting bookings: does any active booking overlap [slot_start, slot_start+duration)?
    -- Previously checked only a 1-second point — this was wrong for durations > 30 min.
    IF v_slot_ts > NOW() + make_interval(mins => v_min_notice) AND NOT EXISTS (
      SELECT 1 FROM public.bookings
      WHERE profile_id = p_profile_id
        AND status NOT IN ('cancelled', 'no_show', 'expired')
        AND tstzrange(booking_datetime - make_interval(mins => v_buffer),
                      booking_end_datetime + make_interval(mins => v_buffer), '[)') &&
            tstzrange(v_slot_ts, v_slot_end_ts, '[)')
    )
    -- Time she blocked herself (lunch break, personal appointment): no slot may overlap it.
    AND NOT EXISTS (
      SELECT 1 FROM public.blocked_times bt
      WHERE bt.profile_id = p_profile_id
        AND tstzrange(bt.starts_at, bt.ends_at, '[)') &&
            tstzrange(v_slot_ts, v_slot_end_ts, '[)')
    ) THEN
      slot_time := v_slot;
      RETURN NEXT;
    END IF;

    v_m := v_m + 30;
    IF v_m >= 60 THEN v_m := v_m - 60; v_h := v_h + 1; END IF;
  END LOOP;

  RETURN;
END;
$function$;
