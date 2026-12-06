-- Schedule for send-client-followups (rebooking emails, review requests, waitlist "a spot opened").
-- Apply AFTER 20261206_01_client_followups.sql and after deploying the function:
--   npx supabase db query --remote -f supabase/migrations/20261206_02_client_followups_cron.sql --yes
--
-- Every 10 minutes (minutes 2, 12, 22, ... so it never starts with the :05 reminders or the :20
-- lifecycle job). The waitlist needs the short interval; review and rebooking emails are
-- idempotent (client_followup_sends unique key), so running often is harmless.
--
-- Reuses the Vault secret of the reminders job (`booking_reminders_cron_secret`, same value as the
-- CRON_SECRET edge function secret). Until it exists, the job runs but makes no HTTP call.
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

SELECT cron.unschedule('nelsy-send-client-followups')
WHERE EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'nelsy-send-client-followups');

SELECT cron.schedule(
  'nelsy-send-client-followups',
  '2-59/10 * * * *',
  $cmd$
  SELECT net.http_post(
    url := 'https://qbrqsvdustqeoplebzwi.supabase.co/functions/v1/send-client-followups',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', s.decrypted_secret
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  )
  FROM (
    SELECT decrypted_secret
    FROM vault.decrypted_secrets
    WHERE name = 'booking_reminders_cron_secret'
    LIMIT 1
  ) s;
  $cmd$
);

-- Rollback (manual):
--   SELECT cron.unschedule('nelsy-send-client-followups');
