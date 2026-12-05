import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import Stripe from 'npm:stripe@13.11.0'

const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
if (!stripeSecretKey) throw new Error('STRIPE_SECRET_KEY is not set')

const stripe = new Stripe(stripeSecretKey, {
  apiVersion: '2023-10-16',
  httpClient: Stripe.createFetchHttpClient(),
})

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const jsonErr = (msg: string, status = 400) =>
    new Response(JSON.stringify({ error: msg }), {
      status,
      headers: { 'Content-Type': 'application/json', ...corsHeaders },
    })

  try {
    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace('Bearer ', '')
    if (!token) return jsonErr('Unauthorized', 401)

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser(token)
    if (authError || !user) return jsonErr('Unauthorized', 401)

    const body = await req.json() as {
      type?: 'charge' | 'payout' | 'refund' | 'transfer' | 'all'
      limit?: number
      starting_after?: string
    }
    const { type = 'all', limit = 25, starting_after } = body

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('stripe_account_id, stripe_onboarding_complete')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) return jsonErr('Profile not found', 404)
    if (!profile.stripe_account_id) {
      return new Response(
        JSON.stringify({ transactions: [], has_more: false }),
        { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
      )
    }

    const accountId = profile.stripe_account_id

    // Map our types to Stripe balance transaction types
    const typeMap: Record<string, string[]> = {
      charge: ['payment', 'charge'],
      payout: ['payout'],
      refund: ['refund', 'payment_refund'],
      transfer: ['transfer'],
      all: [],
    }
    const stripeTypes = typeMap[type] ?? []

    const listParams: Stripe.BalanceTransactionListParams = {
      limit: Math.min(limit, 100),
      ...(starting_after ? { starting_after } : {}),
      ...(stripeTypes.length === 1 ? { type: stripeTypes[0] as Stripe.BalanceTransactionListParams['type'] } : {}),
      // The charge behind each payment carries the booking / product ids, to name the row
      expand: ['data.source'],
    }

    const txList = await stripe.balanceTransactions.list(
      listParams,
      { stripeAccount: accountId },
    )

    // Filter in-app if multiple types requested (Stripe API only accepts one type at a time)
    let txs = txList.data
    if (stripeTypes.length > 1) {
      txs = txs.filter((tx) => stripeTypes.includes(tx.type))
    }

    // What was paid for (display only): the booked service or the product sold. Any failure here
    // leaves the rows unnamed, never blocks the list.
    const metaOf = (tx: Stripe.BalanceTransaction): Record<string, string> => {
      const src = tx.source
      return src && typeof src === 'object' && 'metadata' in src ? ((src as { metadata?: Record<string, string> | null }).metadata ?? {}) : {}
    }
    const sourceId = (tx: Stripe.BalanceTransaction): string | null => {
      const src = tx.source
      return typeof src === 'string' ? src : src && typeof src === 'object' && 'id' in src ? String((src as { id: string }).id) : null
    }
    const bookingIds = [...new Set(txs.map((tx) => metaOf(tx).booking_id).filter(Boolean))]
    const productIds = [...new Set(txs.map((tx) => metaOf(tx).product_id).filter(Boolean))]
    const serviceByBooking = new Map<string, string>()
    const titleByProduct = new Map<string, string>()
    try {
      if (bookingIds.length) {
        const { data: rows } = await supabase.from('bookings').select('id, services(name)').eq('profile_id', user.id).in('id', bookingIds)
        for (const r of (rows ?? []) as { id: string; services: { name?: string } | { name?: string }[] | null }[]) {
          const svc = Array.isArray(r.services) ? r.services[0] : r.services
          if (svc?.name) serviceByBooking.set(r.id, svc.name)
        }
      }
      if (productIds.length) {
        const { data: rows } = await supabase.from('products').select('id, title').eq('profile_id', user.id).in('id', productIds)
        for (const r of (rows ?? []) as { id: string; title: string | null }[]) if (r.title) titleByProduct.set(r.id, r.title)
      }
    } catch (e) {
      console.error('get-stripe-transactions labels:', e instanceof Error ? e.message : e)
    }
    const itemOf = (tx: Stripe.BalanceTransaction): { name: string; kind: 'booking' | 'product' } | null => {
      const m = metaOf(tx)
      if (m.booking_id && serviceByBooking.has(m.booking_id)) return { name: serviceByBooking.get(m.booking_id)!, kind: 'booking' }
      if (m.product_id && titleByProduct.has(m.product_id)) return { name: titleByProduct.get(m.product_id)!, kind: 'product' }
      return null
    }

    return new Response(
      JSON.stringify({
        transactions: txs.map((tx) => ({
          id: tx.id,
          type: tx.type,
          amount: tx.amount,            // smallest unit
          fee: tx.fee,                  // Stripe fee in smallest unit
          net: tx.net,                  // net = amount - fee
          currency: tx.currency,
          status: tx.status,
          description: tx.description,
          created: tx.created,          // unix timestamp
          available_on: tx.available_on,
          source: sourceId(tx),         // Stripe object ID (ch_, po_, re_…)
          item: itemOf(tx),             // { name, kind } of what was paid for, when known
        })),
        has_more: txList.has_more,
        last_id: txs.length > 0 ? txs[txs.length - 1].id : null,
      }),
      { headers: { 'Content-Type': 'application/json', ...corsHeaders } },
    )
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Internal server error'
    console.error('get-stripe-transactions error:', message)
    return jsonErr(message, 500)
  }
})
