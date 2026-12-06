// Public endpoint behind the page /review/<token>: a client rates a past visit (1 to 5 stars) with
// an optional short comment. Deploy with --no-verify-jwt.
//
// The token (booking_review_tokens, emailed by send-client-followups) is the only credential,
// same pattern as manage-booking. One review per booking (UNIQUE booking_id): a second submit
// answers already_submitted and changes nothing. Reviews are plain text, 500 characters max, tags
// stripped (and escaped again wherever they are shown). The pro can hide a review, never edit it.
//
// POST { token, action: 'get' }                          what to show on the page
// POST { token, action: 'submit', rating, comment? }     saves the review
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { rateKey } from '../_shared/contacts.ts'
import {
  isValidToken, parseRating, reviewOpen, reviewerDisplayName, safeTimezone, sanitizeComment,
} from '../_shared/client-followups.ts'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...corsHeaders } })
}

function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') ?? ''
  return (fwd.split(',')[0] || req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || 'unknown').trim()
}

async function allow(bucket: string, windowSeconds: number, max: number): Promise<boolean> {
  const { data, error } = await supabase.rpc('rate_limit_hit', { p_bucket: bucket, p_window_seconds: windowSeconds, p_max: max })
  if (error) {
    console.error('[review] rate_limit_hit failed:', error.message)
    return false
  }
  return data === true
}

async function load(token: string) {
  const { data: tok } = await supabase.from('booking_review_tokens').select('booking_id').eq('token', token).maybeSingle()
  if (!tok) return null
  const { data: booking } = await supabase
    .from('bookings')
    .select('id, profile_id, service_id, booking_datetime, booking_end_datetime, duration_minutes, status, client_name')
    .eq('id', tok.booking_id)
    .maybeSingle()
  if (!booking) return null
  const [{ data: profile }, { data: service }, { data: existing }] = await Promise.all([
    supabase.from('profiles').select('id, salon_name, full_name, slug, timezone, logo_url').eq('id', booking.profile_id).maybeSingle(),
    booking.service_id
      ? supabase.from('services').select('name').eq('id', booking.service_id).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('booking_reviews').select('rating, comment, created_at').eq('booking_id', booking.id).maybeSingle(),
  ])
  if (!profile) return null
  return { booking, profile, serviceName: (service?.name as string | undefined) ?? null, existing }
}

type Loaded = NonNullable<Awaited<ReturnType<typeof load>>>

function view(l: Loaded, now: Date) {
  return {
    studio: String(l.profile.salon_name || l.profile.full_name || 'your beauty pro'),
    slug: l.profile.slug ?? null,
    logo_url: l.profile.logo_url ?? null,
    service: l.serviceName,
    start: l.booking.booking_datetime,
    timezone: safeTimezone(l.profile.timezone as string | null),
    client_first_name: String(l.booking.client_name ?? '').trim().split(/\s+/)[0] ?? '',
    state: l.existing ? 'submitted' : reviewOpen(l.booking, now),
    review: l.existing ? { rating: l.existing.rating, comment: l.existing.comment } : null,
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json({ error: 'bad_request' }, 400)
  }
  const token = typeof body.token === 'string' ? body.token.trim() : ''
  const action = typeof body.action === 'string' ? body.action : 'get'
  if (!isValidToken(token)) return json({ error: 'not_found' }, 404)

  try {
    if (!(await allow(`rv:ip:${await rateKey(clientIp(req))}`, 3600, 60))) {
      return json({ error: 'rate_limited', message: 'Too many requests. Please try again a little later.' }, 429)
    }
    const l = await load(token)
    if (!l) return json({ error: 'not_found' }, 404)
    const now = new Date()

    if (action === 'get') return json({ visit: view(l, now) })
    if (action !== 'submit') return json({ error: 'bad_request' }, 400)

    if (l.existing) return json({ error: 'already_submitted', visit: view(l, now) }, 409)
    const state = reviewOpen(l.booking, now)
    if (state !== 'ok') return json({ error: 'not_allowed', visit: view(l, now) }, 409)

    const rating = parseRating(body.rating)
    if (rating === null) return json({ error: 'bad_rating', message: 'Choose from 1 to 5 stars.' }, 400)
    const comment = sanitizeComment(body.comment)

    const { error } = await supabase.from('booking_reviews').insert({
      booking_id: l.booking.id,
      profile_id: l.booking.profile_id,
      service_id: l.booking.service_id ?? null,
      service_name: l.serviceName ? l.serviceName.slice(0, 120) : null,
      rating,
      comment,
      reviewer_name: reviewerDisplayName(l.booking.client_name),
    })
    if (error) {
      // Two submits at once: the unique booking_id keeps one.
      if (error.code === '23505') {
        const fresh = await load(token)
        return json({ error: 'already_submitted', visit: fresh ? view(fresh, now) : null }, 409)
      }
      throw error
    }
    const fresh = await load(token)
    return json({ ok: true, visit: fresh ? view(fresh, new Date()) : null })
  } catch (e) {
    console.error('[review] failed', e instanceof Error ? e.message : String(e))
    return json({ error: 'server_error' }, 500)
  }
})
