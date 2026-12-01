-- =============================================================================
-- Migration: 20261202_01_apple_billing.sql
--
-- A Nelsy plan is paid either on getnelsy.com (Stripe) or inside the iOS app (Apple
-- in-app subscription), never both for one account.
--   billing_provider                 'stripe' (default when null) or 'apple'
--   apple_original_transaction_id    the id Apple keeps for the whole life of one subscription
-- Both are written by the edge functions only (service role). The booking ledger is untouched.
-- =============================================================================

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS billing_provider text
    CHECK (billing_provider IS NULL OR billing_provider IN ('stripe', 'apple')),
  ADD COLUMN IF NOT EXISTS apple_original_transaction_id text;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_apple_original_transaction_id_key
  ON profiles (apple_original_transaction_id)
  WHERE apple_original_transaction_id IS NOT NULL;

-- A pro must not be able to switch her own billing source from the browser.
CREATE OR REPLACE FUNCTION public.protect_billing_provider()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF coalesce(auth.role(), '') = 'authenticated' THEN
    NEW.billing_provider := OLD.billing_provider;
    NEW.apple_original_transaction_id := OLD.apple_original_transaction_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_billing_provider ON profiles;
CREATE TRIGGER protect_billing_provider
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_billing_provider();
