-- =============================================================================
-- Client follow-ups: rebooking reminders, review requests, waitlist.
-- Rules: supabase/functions/_shared/client-followups.ts (unit tested). Sender: send-client-followups.
--
-- Apply with:
--   npx supabase db query --remote -f supabase/migrations/20261206_01_client_followups.sql --yes
-- then 20261206_02_client_followups_cron.sql (the schedule).
--
-- Additive only. No change to the availability / slot computation, the overlap constraint, the
-- money ledger, or any existing trigger. One NEW trigger on bookings (trg_waitlist_opening) that
-- only writes to the new waitlist_openings queue and can never fail or slow a booking update
-- noticeably (exception-safe, one EXISTS check when no one is waitlisted).
--
-- Tables (RLS on all of them):
--   client_followup_sends   one row per (booking, kind) email sent. UNIQUE key = never twice.
--   booking_review_tokens   private review link token per booking (service role only)
--   booking_reviews         one review per booking. Pros read theirs and can hide one (not edit).
--   waitlist_entries        clients waiting for a day / range. Pros read and delete theirs.
--   waitlist_openings       queue filled by the trigger when a booked slot frees up
--   waitlist_notifications  one row per (entry, day) "a spot opened" email. UNIQUE = never twice.
-- Functions:
--   public_studio_followups(profile)        public page: waitlist on/off, open weekdays, closed
--                                           days, visible reviews (only from 3). No client email.
--   client_followup_candidates(now, limit)  service role only, used by send-client-followups.
--
-- Idempotent: safe to run twice.
-- =============================================================================
BEGIN;

-- ── 1. Per-service rebooking delay ───────────────────────────────────────────
-- NULL = use the pro's default (notification_preferences.rebooking_delay_days, default 21).
-- 0 = never send a rebooking email for this service.
ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS rebook_after_days integer
  CHECK (rebook_after_days IS NULL OR rebook_after_days BETWEEN 0 AND 365);

COMMENT ON COLUMN public.services.rebook_after_days IS
  'Rebooking email delay in days after the appointment. NULL = the pro default, 0 = never.';

-- ── 2. Sends log (idempotency for review + rebooking emails) ─────────────────
CREATE TABLE IF NOT EXISTS public.client_followup_sends (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id  uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  booking_id  uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  kind        text NOT NULL CHECK (kind IN ('review', 'rebook')),
  -- lowercase, for the per-client cooldown
  email       text NOT NULL CHECK (char_length(email) <= 254 AND email = lower(email)),
  -- true when the review request and the rebooking went out in one email
  combined    boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT client_followup_sends_booking_kind_key UNIQUE (booking_id, kind)
);
CREATE INDEX IF NOT EXISTS client_followup_sends_client_idx
  ON public.client_followup_sends (profile_id, email, created_at DESC);

ALTER TABLE public.client_followup_sends ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS client_followup_sends_owner_select ON public.client_followup_sends;
CREATE POLICY client_followup_sends_owner_select ON public.client_followup_sends
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
REVOKE ALL ON public.client_followup_sends FROM anon, authenticated;
GRANT SELECT ON public.client_followup_sends TO authenticated;

-- ── 3. Review link tokens (same pattern as booking_manage_tokens) ────────────
-- Created lazily by send-client-followups when the review email goes out. No policy: only edge
-- functions (service role) read it.
CREATE TABLE IF NOT EXISTS public.booking_review_tokens (
  booking_id  uuid PRIMARY KEY REFERENCES public.bookings(id) ON DELETE CASCADE,
  token       uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  created_at  timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.booking_review_tokens ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.booking_review_tokens FROM anon, authenticated;

-- ── 4. Reviews ───────────────────────────────────────────────────────────────
-- Written only by the review edge function (service role). No client email here: the public
-- name is "First L." computed at insert time.
CREATE TABLE IF NOT EXISTS public.booking_reviews (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id     uuid NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  profile_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id     uuid REFERENCES public.services(id) ON DELETE SET NULL,
  service_name   text CHECK (service_name IS NULL OR char_length(service_name) <= 120),
  rating         smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment        text CHECK (comment IS NULL OR char_length(comment) <= 500),
  reviewer_name  text NOT NULL CHECK (char_length(reviewer_name) BETWEEN 1 AND 40),
  is_hidden      boolean NOT NULL DEFAULT false,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS booking_reviews_profile_idx
  ON public.booking_reviews (profile_id, created_at DESC);

ALTER TABLE public.booking_reviews ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS booking_reviews_owner_select ON public.booking_reviews;
CREATE POLICY booking_reviews_owner_select ON public.booking_reviews
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
DROP POLICY IF EXISTS booking_reviews_owner_hide ON public.booking_reviews;
CREATE POLICY booking_reviews_owner_hide ON public.booking_reviews
  FOR UPDATE TO authenticated USING (profile_id = auth.uid()) WITH CHECK (profile_id = auth.uid());
REVOKE ALL ON public.booking_reviews FROM anon, authenticated;
GRANT SELECT ON public.booking_reviews TO authenticated;
-- Hide or show only: the rating and the text can never be changed by the pro.
GRANT UPDATE (is_hidden) ON public.booking_reviews TO authenticated;

-- ── 5. Waitlist ──────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.waitlist_entries (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id        uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id        uuid REFERENCES public.services(id) ON DELETE SET NULL,
  service_name      text CHECK (service_name IS NULL OR char_length(service_name) <= 120),
  client_name       text NOT NULL CHECK (char_length(client_name) BETWEEN 1 AND 100),
  client_email      text NOT NULL CHECK (char_length(client_email) BETWEEN 3 AND 254 AND client_email = lower(client_email)),
  date_from         date NOT NULL,
  date_to           date NOT NULL,
  -- the client's private "leave the waitlist" link
  token             uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  notify_count      integer NOT NULL DEFAULT 0 CHECK (notify_count >= 0),
  last_notified_at  timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT waitlist_entries_range_check CHECK (date_to >= date_from AND date_to - date_from <= 30)
);
CREATE INDEX IF NOT EXISTS waitlist_entries_profile_dates_idx
  ON public.waitlist_entries (profile_id, date_from, date_to);
CREATE INDEX IF NOT EXISTS waitlist_entries_client_idx
  ON public.waitlist_entries (profile_id, client_email);

ALTER TABLE public.waitlist_entries ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS waitlist_entries_owner_select ON public.waitlist_entries;
CREATE POLICY waitlist_entries_owner_select ON public.waitlist_entries
  FOR SELECT TO authenticated USING (profile_id = auth.uid());
DROP POLICY IF EXISTS waitlist_entries_owner_delete ON public.waitlist_entries;
CREATE POLICY waitlist_entries_owner_delete ON public.waitlist_entries
  FOR DELETE TO authenticated USING (profile_id = auth.uid());
REVOKE ALL ON public.waitlist_entries FROM anon, authenticated;
-- Every column except the client's private token.
GRANT SELECT (id, profile_id, service_id, service_name, client_name, client_email, date_from, date_to,
              notify_count, last_notified_at, created_at) ON public.waitlist_entries TO authenticated;
GRANT DELETE ON public.waitlist_entries TO authenticated;

-- Queue of freed slots, filled by the trigger below, emptied by send-client-followups.
CREATE TABLE IF NOT EXISTS public.waitlist_openings (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  profile_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id    uuid,
  day           date NOT NULL,          -- in the studio's timezone
  slot_start    timestamptz NOT NULL,
  booking_id    uuid,
  reason        text NOT NULL CHECK (reason IN ('cancelled', 'expired', 'moved')),
  created_at    timestamptz NOT NULL DEFAULT now(),
  processed_at  timestamptz
);
CREATE INDEX IF NOT EXISTS waitlist_openings_pending_idx
  ON public.waitlist_openings (created_at) WHERE processed_at IS NULL;
ALTER TABLE public.waitlist_openings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.waitlist_openings FROM anon, authenticated;

CREATE TABLE IF NOT EXISTS public.waitlist_notifications (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id    uuid NOT NULL REFERENCES public.waitlist_entries(id) ON DELETE CASCADE,
  day         date NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT waitlist_notifications_entry_day_key UNIQUE (entry_id, day)
);
ALTER TABLE public.waitlist_notifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.waitlist_notifications FROM anon, authenticated;

-- ── 6. The hook: a booked slot frees up ──────────────────────────────────────
-- One trigger covers every cancellation path without touching them:
--   client self-cancel (manage-booking), pro cancel (dashboard / app, a direct update),
--   expiry of an unpaid pending booking (pg_cron job nelsy-expire-pending-bookings, plain SQL),
--   and a client moving her booking (the old time frees up).
-- It only queues a row; emails are sent by send-client-followups. It never raises: any error is
-- swallowed so a booking update can never fail because of the waitlist.
CREATE OR REPLACE FUNCTION public.enqueue_waitlist_opening()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_reason text;
  v_tz     text;
  v_day    date;
BEGIN
  BEGIN
    IF NEW.status IN ('cancelled', 'expired') AND OLD.status IN ('pending', 'confirmed', 'paid') THEN
      v_reason := CASE WHEN NEW.status = 'expired' THEN 'expired' ELSE 'cancelled' END;
    ELSIF NEW.booking_datetime IS DISTINCT FROM OLD.booking_datetime
      AND OLD.status IN ('confirmed', 'paid') AND NEW.status IN ('confirmed', 'paid') THEN
      v_reason := 'moved';
    ELSE
      RETURN NULL;
    END IF;

    -- Past slots and pros with nobody waiting: nothing to do (the common case stops here).
    IF OLD.booking_datetime <= now() THEN RETURN NULL; END IF;
    IF NOT EXISTS (SELECT 1 FROM public.waitlist_entries w WHERE w.profile_id = OLD.profile_id) THEN
      RETURN NULL;
    END IF;

    SELECT p.timezone INTO v_tz FROM public.profiles p WHERE p.id = OLD.profile_id;
    BEGIN
      v_day := (OLD.booking_datetime AT TIME ZONE coalesce(nullif(v_tz, ''), 'Europe/Paris'))::date;
    EXCEPTION WHEN OTHERS THEN
      v_day := (OLD.booking_datetime AT TIME ZONE 'Europe/Paris')::date;
    END;

    INSERT INTO public.waitlist_openings (profile_id, service_id, day, slot_start, booking_id, reason)
    VALUES (OLD.profile_id, OLD.service_id, v_day, OLD.booking_datetime, OLD.id, v_reason);
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'enqueue_waitlist_opening skipped for booking %: %', OLD.id, SQLERRM;
  END;
  RETURN NULL;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.enqueue_waitlist_opening() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_waitlist_opening ON public.bookings;
CREATE TRIGGER trg_waitlist_opening
  AFTER UPDATE OF status, booking_datetime ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.enqueue_waitlist_opening();

-- ── 7. Public page data ──────────────────────────────────────────────────────
-- One call per studio page. Returns NULL for a studio that is not live (same rule as the page).
-- Reviews: only when at least 3 are visible, latest 6, no client email or booking id.
CREATE OR REPLACE FUNCTION public.public_studio_followups(p_profile_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_prefs    jsonb;
  v_status   text;
  v_tz       text;
  v_today    date;
  v_count    integer;
  v_avg      numeric;
  v_reviews  jsonb := NULL;
  v_weekdays integer[];
  v_closed   date[];
BEGIN
  SELECT coalesce(p.notification_preferences, '{}'::jsonb), p.subscription_status, p.timezone
    INTO v_prefs, v_status, v_tz
    FROM public.profiles p WHERE p.id = p_profile_id;
  IF NOT FOUND OR v_status IS NULL OR v_status IN ('inactive', 'incomplete', 'canceled', 'cancelled') THEN
    RETURN NULL;
  END IF;

  BEGIN
    v_today := (now() AT TIME ZONE coalesce(nullif(v_tz, ''), 'Europe/Paris'))::date;
  EXCEPTION WHEN OTHERS THEN
    v_today := (now() AT TIME ZONE 'Europe/Paris')::date;
  END;

  SELECT count(*), avg(r.rating) INTO v_count, v_avg
    FROM public.booking_reviews r WHERE r.profile_id = p_profile_id AND NOT r.is_hidden;

  IF v_count >= 3 THEN
    SELECT jsonb_build_object(
             'count', v_count,
             'average', round(v_avg, 1),
             'items', coalesce(jsonb_agg(jsonb_build_object(
               'id', x.id, 'rating', x.rating, 'comment', x.comment, 'name', x.reviewer_name,
               'service', x.service_name, 'created_at', x.created_at) ORDER BY x.created_at DESC), '[]'::jsonb))
      INTO v_reviews
      FROM (
        SELECT r.id, r.rating, r.comment, r.reviewer_name, r.service_name, r.created_at
          FROM public.booking_reviews r
         WHERE r.profile_id = p_profile_id AND NOT r.is_hidden
         ORDER BY r.created_at DESC
         LIMIT 6
      ) x;
  END IF;

  SELECT array_agg(DISTINCT a.day_of_week) INTO v_weekdays
    FROM public.availabilities a WHERE a.profile_id = p_profile_id AND a.active = true;
  SELECT array_agg(c.closed_date ORDER BY c.closed_date) INTO v_closed
    FROM public.closed_dates c
   WHERE c.profile_id = p_profile_id AND c.closed_date BETWEEN v_today AND v_today + 130;

  RETURN jsonb_build_object(
    'waitlist', coalesce(v_prefs -> 'waitlist_enabled', 'true'::jsonb) <> 'false'::jsonb,
    'open_weekdays', to_jsonb(coalesce(v_weekdays, ARRAY[]::integer[])),
    'closed_dates', to_jsonb(coalesce(v_closed, ARRAY[]::date[])),
    'reviews', v_reviews
  );
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.public_studio_followups(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_studio_followups(uuid) TO anon, authenticated, service_role;

-- ── 8. Candidates for review + rebooking emails (service role only) ──────────
-- Loose SQL pre-filter on the due windows (a superset); the exact rules live in
-- supabase/functions/_shared/client-followups.ts (unit tested).
CREATE OR REPLACE FUNCTION public.client_followup_candidates(p_now timestamptz DEFAULT now(), p_limit integer DEFAULT 1000)
 RETURNS TABLE (
   id uuid, profile_id uuid, status text, booking_datetime timestamptz, booking_end_datetime timestamptz,
   duration_minutes integer, completed_at timestamptz, client_email text, client_name text,
   service_id uuid, service_name text, service_active boolean, rebook_after_days integer,
   review_sent boolean, rebook_sent boolean, has_review boolean, has_later_booking boolean,
   unsubscribed boolean, last_followup_at timestamptz
 )
 LANGUAGE sql
 STABLE
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
  WITH base AS (
    SELECT b.*, s.name AS s_name, s.active AS s_active, s.rebook_after_days AS s_days,
           greatest(7, least(120, coalesce(
             nullif(s.rebook_after_days, 0),
             CASE WHEN (pr.notification_preferences ->> 'rebooking_delay_days') ~ '^\d{1,3}$'
                  THEN (pr.notification_preferences ->> 'rebooking_delay_days')::integer END,
             21))) AS delay_days
      FROM public.bookings b
      JOIN public.profiles pr ON pr.id = b.profile_id
      LEFT JOIN public.services s ON s.id = b.service_id
     WHERE b.status IN ('completed', 'confirmed', 'paid')
       AND b.client_email IS NOT NULL
       AND b.booking_datetime < p_now - interval '2 hours'
       AND b.booking_datetime >= p_now - interval '130 days'
  )
  SELECT x.id, x.profile_id, x.status, x.booking_datetime, x.booking_end_datetime,
         x.duration_minutes, x.completed_at, x.client_email, x.client_name,
         x.service_id, x.s_name, x.s_active, x.s_days,
         EXISTS (SELECT 1 FROM public.client_followup_sends f WHERE f.booking_id = x.id AND f.kind = 'review'),
         EXISTS (SELECT 1 FROM public.client_followup_sends f WHERE f.booking_id = x.id AND f.kind = 'rebook'),
         EXISTS (SELECT 1 FROM public.booking_reviews r WHERE r.booking_id = x.id),
         EXISTS (SELECT 1 FROM public.bookings l
                  WHERE l.profile_id = x.profile_id AND l.id <> x.id
                    AND lower(btrim(l.client_email)) = lower(btrim(x.client_email))
                    AND l.booking_datetime > x.booking_datetime
                    AND l.status IN ('confirmed', 'paid', 'completed')),
         EXISTS (SELECT 1 FROM public.contacts c
                  WHERE c.profile_id = x.profile_id AND lower(c.email) = lower(btrim(x.client_email))
                    AND c.unsubscribed_at IS NOT NULL),
         (SELECT max(f.created_at) FROM public.client_followup_sends f
           WHERE f.profile_id = x.profile_id AND f.email = lower(btrim(x.client_email)))
    FROM base x
   WHERE (
           -- review window (due 2h to 24h after the end, sent within 7 days)
           x.booking_datetime >= p_now - interval '10 days'
           -- rebooking window (due delay_days after the end, sent within 7 days)
        OR (x.booking_datetime >= p_now - make_interval(days => x.delay_days + 9)
            AND x.booking_datetime < p_now - make_interval(days => x.delay_days - 1))
         )
     AND NOT (
           EXISTS (SELECT 1 FROM public.client_followup_sends f WHERE f.booking_id = x.id AND f.kind = 'review')
       AND EXISTS (SELECT 1 FROM public.client_followup_sends f WHERE f.booking_id = x.id AND f.kind = 'rebook')
         )
   ORDER BY x.booking_datetime DESC
   LIMIT least(greatest(coalesce(p_limit, 1000), 1), 2000);
$function$;
REVOKE EXECUTE ON FUNCTION public.client_followup_candidates(timestamptz, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.client_followup_candidates(timestamptz, integer) TO service_role;

COMMIT;

-- Rollback (manual):
--   DROP TRIGGER IF EXISTS trg_waitlist_opening ON public.bookings;
--   DROP FUNCTION IF EXISTS public.enqueue_waitlist_opening();
--   DROP FUNCTION IF EXISTS public.public_studio_followups(uuid);
--   DROP FUNCTION IF EXISTS public.client_followup_candidates(timestamptz, integer);
--   DROP TABLE IF EXISTS public.waitlist_notifications, public.waitlist_openings, public.waitlist_entries,
--     public.booking_reviews, public.booking_review_tokens, public.client_followup_sends;
--   ALTER TABLE public.services DROP COLUMN IF EXISTS rebook_after_days;
