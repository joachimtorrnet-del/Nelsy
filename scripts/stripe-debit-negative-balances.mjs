#!/usr/bin/env node
// One-off: make sure every Nelsy connected account lets Stripe debit its bank account when its balance goes
// negative (settings.payouts.debit_negative_balances = true). New accounts get it at creation
// (supabase/functions/_shared/connect-account.ts). On Express accounts Stripe's default is already true
// ("The default value is false when controller.requirement_collection is application, which includes Custom
// accounts, otherwise true"), so this mostly REPORTS; it only changes accounts that have it off.
//
// Usage (NOT run by the agent that wrote it; run it yourself, test key first):
//   STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-debit-negative-balances.mjs          # dry run, lists only
//   STRIPE_SECRET_KEY=sk_test_... node scripts/stripe-debit-negative-balances.mjs --apply  # updates the ones that are off
//
// The key is read from the environment and never printed. No dependency: plain fetch on the Stripe API.

const KEY = process.env.STRIPE_SECRET_KEY;
const APPLY = process.argv.includes('--apply');

if (!KEY) {
  console.error('STRIPE_SECRET_KEY is not set.');
  process.exit(1);
}
console.log(`Mode: ${KEY.startsWith('sk_live_') ? 'LIVE' : 'test'} key, ${APPLY ? 'APPLY (will update)' : 'dry run (no change)'}`);

async function stripe(path, { method = 'GET', form } = {}) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Stripe-Version': '2023-10-16',
      ...(form ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: form ? new URLSearchParams(form).toString() : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${data?.error?.message ?? ''}`);
  return data;
}

let startingAfter = null;
const counts = { total: 0, alreadyOn: 0, off: 0, updated: 0, failed: 0 };

do {
  const page = await stripe(`accounts?limit=100${startingAfter ? `&starting_after=${startingAfter}` : ''}`);
  for (const acct of page.data) {
    counts.total += 1;
    const on = acct.settings?.payouts?.debit_negative_balances === true;
    const liable = acct.controller?.losses?.payments ?? 'unknown';
    if (on) { counts.alreadyOn += 1; continue; }
    counts.off += 1;
    console.log(`${acct.id} ${acct.country} type=${acct.type} losses=${liable}: debit_negative_balances is OFF`);
    if (!APPLY) continue;
    try {
      await stripe(`accounts/${acct.id}`, { method: 'POST', form: { 'settings[payouts][debit_negative_balances]': 'true' } });
      counts.updated += 1;
      console.log(`  -> updated`);
    } catch (e) {
      counts.failed += 1;
      console.log(`  -> failed: ${e instanceof Error ? e.message : e}`);
    }
  }
  startingAfter = page.has_more ? page.data[page.data.length - 1].id : null;
} while (startingAfter);

console.log(JSON.stringify(counts));
