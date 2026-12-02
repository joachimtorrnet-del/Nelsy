# Apple subscription in the app (plan, not built)

Status on 2026-12-02: the code is written, nothing has been tested with Apple yet (no paid developer
account, no products). What exists:

- App: `@capgo/native-purchases` (StoreKit 2), `src/mobile/lib/iap.ts`, the signup trial screen with
  Apple's real offers, the plan screen `/plan` (subscribe or restore), "Manage in Apple subscriptions"
  in Settings. When the products do not load, the app keeps the free trial without a card.
- Server: `supabase/functions/_shared/apple.ts`, `apple-subscription` (links a purchase to the account),
  `apple-notifications` (renewals, cancellations, refunds). Both read the subscription state back from
  Apple and need the secrets APPLE_ISSUER_ID, APPLE_KEY_ID, APPLE_PRIVATE_KEY (and APPLE_BUNDLE_ID).
  Without them they answer 503.
- Database: `supabase/migrations/20261202_01_apple_billing.sql` (billing_provider,
  apple_original_transaction_id, and a trigger so a pro cannot change them herself). Applied on
  2026-12-02. The four functions are deployed (`apple-notifications` with `--no-verify-jwt`: Apple
  cannot send our auth header). Checked that day with the test account: both Apple functions answer
  "not configured" until the secrets exist, a normal profile update still works, and an attempt to
  set the billing source from the browser is ignored.
- Product ids expected by the app: `nelsy_independent_monthly` and `nelsy_independent_yearly`, same
  price as getnelsy.com (founder decision, 2 December 2026), each with a 14-day free introductory offer.
- Tests: `src/lib/__tests__/apple.test.ts` (state mapping). No sandbox purchase has been made.

## Decisions taken

- Two products in the app: monthly and yearly, both with a 14-day free trial (Apple introductory offer).
- One place to manage each subscription: bought in the app = managed with Apple (Settings > Apple ID >
  Subscriptions). Bought on getnelsy.com = managed on the website with Stripe. Never both for one account.
- Prices shown in the app are the localized prices StoreKit returns, never hardcoded.

## What is needed first (founder)

1. Paid Apple Developer membership, the team selected in Xcode.
2. App Store Connect: app record `com.getnelsy.app`, Paid Apps agreement, bank and tax forms.
3. One subscription group "Nelsy" with two products, for example `nelsy_independent_monthly` and
   `nelsy_independent_yearly`, each with a 14-day free introductory offer.
4. App Store Server Notifications V2 URL pointing to the edge function below, and an App Store
   Connect API key (issuer id, key id, private key) stored as Supabase secrets, never in the repo.

## What to build

1. **App**: a StoreKit 2 plugin for Capacitor. `iapAvailable()` returns true when the products load.
   The trial screen then uses real offers; "Start my free trial" opens the Apple sheet; "Restore"
   calls restore. On success the app sends the signed transaction to the server and waits for the
   profile to show `trialing`.
2. **Database** (new migration): columns on `profiles` for the billing source
   (`billing_provider`: `stripe` | `apple`) and the Apple original transaction id (unique). No change
   to the booking ledger.
3. **Edge function `apple-subscription`** (verify the caller's JWT): receives the signed transaction,
   verifies it with Apple's public keys, links the original transaction id to the profile and sets
   `plan`, `subscription_status = 'trialing'`, `trial_ends_at`. Refuses when the account already has
   an active Stripe subscription.
4. **Edge function `apple-notifications`** (public, verifies Apple's signature): maps
   DID_RENEW, DID_CHANGE_RENEWAL_STATUS, EXPIRED, DID_FAIL_TO_RENEW, REFUND, GRACE_PERIOD_EXPIRED to
   `subscription_status` (`active`, `past_due`, `cancelled`) and `current_period_end`.
5. **App screens**: when the trial or plan has ended and the build is iOS, show the same Apple screen
   instead of a link to the website. Remove "Manage plan on getnelsy.com" for Apple subscribers and
   show "Manage in your Apple subscriptions".
6. **Website**: for an account with `billing_provider = 'apple'`, hide the Stripe plan controls and
   say the plan is managed with Apple.
7. **Day 10 email** (`send-lifecycle-emails`): for Apple subscribers, do not ask for a card; say the
   plan renews through Apple and how to cancel.

## Tests before sending to Apple

- Sandbox purchase, restore on a second device, cancel during the trial, renewal, refund.
- An account that already pays with Stripe cannot buy in the app.
- App Review account: see `docs/mobile/app-store-checklist.md`.

## Money

Apple keeps 15% (Small Business Program, to enrol in App Store Connect) or 30% otherwise.
