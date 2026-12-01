// App Store Server Notifications V2: Apple calls this when a subscription renews, is cancelled,
// expires, fails to bill or is refunded. Public endpoint (Apple cannot send our auth header).
//
// The notification is used only to learn WHICH subscription changed. Its content is not trusted:
// the current state is read back from Apple (see ../_shared/apple.ts), then written on the profile
// that owns that subscription. An unknown subscription is ignored. Always answers 200 once the
// request is understood, so Apple does not retry forever on something we chose to ignore.
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { appleConfig, applePatch, appleSubscriptionState, decodeJwsPayload } from '../_shared/apple.ts'
import type { AppleTransaction } from '../_shared/apple.ts'

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

interface NotificationPayload {
  notificationType?: string
  subtype?: string
  data?: { bundleId?: string; signedTransactionInfo?: string }
}

serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405)
  try {
    const cfg = appleConfig((n) => Deno.env.get(n))
    if (!cfg) return json({ error: 'Not configured' }, 503)

    const { signedPayload } = await req.json().catch(() => ({})) as { signedPayload?: string }
    const payload = signedPayload ? decodeJwsPayload<NotificationPayload>(signedPayload) : null
    const hinted = payload?.data?.signedTransactionInfo ? decodeJwsPayload<AppleTransaction>(payload.data.signedTransactionInfo) : null
    const pointer = hinted?.originalTransactionId ?? hinted?.transactionId
    if (!payload || !pointer || !/^\d{1,32}$/.test(pointer)) return json({ ignored: 'unreadable' })
    if (payload.data?.bundleId && payload.data.bundleId !== cfg.bundleId) return json({ ignored: 'other app' })

    const state = await appleSubscriptionState(cfg, pointer)
    if (!state?.tx.originalTransactionId) return json({ ignored: 'unknown to Apple' })

    const supabase = createClient(Deno.env.get('SUPABASE_URL') ?? '', Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '')
    const { data: profile } = await supabase
      .from('profiles').select('id, billing_provider')
      .eq('apple_original_transaction_id', state.tx.originalTransactionId).maybeSingle()
    if (!profile || profile.billing_provider !== 'apple') return json({ ignored: 'no account for this subscription' })

    const patch = applePatch(state.status, state.tx, state.renewal)
    const { error } = await supabase.from('profiles')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', profile.id)
    if (error) {
      console.error('[apple-notifications] profile update', error.message)
      return json({ error: 'Could not save' }, 500) // Apple retries
    }
    console.log(`[apple-notifications] ${payload.notificationType ?? '?'}${payload.subtype ? '/' + payload.subtype : ''} -> ${patch.subscription_status}`)
    return json({ ok: true })
  } catch (err) {
    console.error('apple-notifications error:', err instanceof Error ? err.message : err)
    return json({ error: 'Internal server error' }, 500)
  }
})
