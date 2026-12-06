// Public: the waitlist of a studio page. Deploy with --no-verify-jwt (visitors are anonymous).
//
// POST { action: 'join', profile_id, service_id, name, email, date_from, date_to?, website? }
//   Adds the client to the pro's waitlist for a day or a range (31 days max). Rate limited per IP
//   and per email, deduped (an overlapping entry for the same client and service is widened),
//   capped per client. `website` is a honeypot: when filled, the answer is a silent success.
// POST { action: 'get', token }    the entry behind a "leave the waitlist" link
// POST { action: 'leave', token }  deletes it
//
// Nothing here touches bookings or availability. "A spot opened" emails are sent by
// send-client-followups. The response never says whether an email was already on the list.
import { serve } from 'https://deno.land/std@0.208.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { rateKey } from '../_shared/contacts.ts'
import {
  WAITLIST_ENTRIES_PER_CLIENT, dayInZone, followupPrefs, isValidToken, mergeWaitlistRange, safeTimezone,
  studioIsLive, validateWaitlistInput,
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

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const TOO_MANY = { error: 'rate_limited', message: 'Too many requests. Please try again a little later.' }
const UNAVAILABLE = { error: 'not_available', message: 'The waitlist is not available for this studio.' }
const ERRORS: Record<string, string> = {
  name: 'Enter your name.',
  email: 'Enter a valid email address.',
  date: 'Choose a day.',
  date_past: 'Choose a day from today on.',
  date_far: 'Choose a day in the next 4 months.',
  range: 'Choose a range of 31 days or less.',
}
/** Entries per studio, all clients together: a ceiling against abuse. */
const MAX_ENTRIES_PER_STUDIO = 500

function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') ?? ''
  return (fwd.split(',')[0] || req.headers.get('cf-connecting-ip') || req.headers.get('x-real-ip') || 'unknown').trim()
}

async function allow(bucket: string, windowSeconds: number, max: number): Promise<boolean> {
  const { data, error } = await supabase.rpc('rate_limit_hit', { p_bucket: bucket, p_window_seconds: windowSeconds, p_max: max })
  if (error) {
    console.error('[waitlist] rate_limit_hit failed:', error.message)
    return false // fail closed
  }
  return data === true
}

async function entryView(token: string) {
  const { data: entry } = await supabase
    .from('waitlist_entries')
    .select('id, profile_id, service_name, client_name, date_from, date_to')
    .eq('token', token)
    .maybeSingle()
  if (!entry) return null
  const { data: p } = await supabase.from('profiles').select('salon_name, full_name, slug').eq('id', entry.profile_id).maybeSingle()
  return {
    id: entry.id as string,
    studio: String(p?.salon_name || p?.full_name || 'your beauty pro'),
    slug: (p?.slug as string | null) ?? null,
    service: (entry.service_name as string | null) ?? null,
    first_name: String(entry.client_name ?? '').trim().split(/\s+/)[0] ?? '',
    date_from: entry.date_from as string,
    date_to: entry.date_to as string,
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405)

  try {
    const body = await req.json().catch(() => ({})) as Record<string, unknown>
    const action = typeof body.action === 'string' ? body.action : ''

    if (action === 'get' || action === 'leave') {
      const token = typeof body.token === 'string' ? body.token.trim() : ''
      if (!isValidToken(token)) return json({ error: 'not_found' }, 404)
      if (!(await allow(`wl:tok:${await rateKey(clientIp(req))}`, 3600, 60))) return json(TOO_MANY, 429)
      const view = await entryView(token)
      if (!view) return json({ error: 'not_found' }, 404)
      if (action === 'get') {
        const { id: _id, ...rest } = view
        return json({ entry: rest })
      }
      const { error } = await supabase.from('waitlist_entries').delete().eq('id', view.id)
      if (error) throw error
      return json({ ok: true, studio: view.studio, slug: view.slug })
    }

    if (action !== 'join') return json({ error: 'bad_request' }, 400)

    const profileId = typeof body.profile_id === 'string' ? body.profile_id : ''
    const serviceId = typeof body.service_id === 'string' && body.service_id ? body.service_id : null
    if (!UUID_RE.test(profileId) || (serviceId && !UUID_RE.test(serviceId))) return json({ error: 'bad_request' }, 400)

    // Rate limits before any lookup (hashed keys, never a raw IP or email).
    if (!(await allow(`wl:ip:${await rateKey(clientIp(req))}`, 3600, 10))) return json(TOO_MANY, 429)
    const emailRaw = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (emailRaw && !(await allow(`wl:em:${profileId}:${await rateKey(emailRaw)}`, 86400, 6))) return json(TOO_MANY, 429)

    // Honeypot: bots fill every field. Same answer as a real join, nothing stored.
    if (typeof body.website === 'string' && body.website.trim()) return json({ ok: true })

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, subscription_status, timezone, notification_preferences')
      .eq('id', profileId)
      .maybeSingle()
    if (!profile || !studioIsLive(profile.subscription_status) || !followupPrefs(profile.notification_preferences).waitlist) {
      return json(UNAVAILABLE, 404)
    }

    let serviceName: string | null = null
    if (serviceId) {
      const { data: service } = await supabase
        .from('services').select('id, name, active').eq('id', serviceId).eq('profile_id', profileId).maybeSingle()
      if (!service || service.active === false) return json(UNAVAILABLE, 404)
      serviceName = String(service.name ?? '').slice(0, 120) || null
    }

    const today = dayInZone(new Date(), safeTimezone(profile.timezone))
    const checked = validateWaitlistInput(body, today)
    if (!checked.ok) return json({ error: checked.error, message: ERRORS[checked.error] }, 400)
    const v = checked.value

    // Dedupe: widen an overlapping entry of the same client for the same service.
    const { data: mine } = await supabase
      .from('waitlist_entries')
      .select('id, service_id, date_from, date_to')
      .eq('profile_id', profileId)
      .eq('client_email', v.email)
      .gte('date_to', today)
    const sameService = (mine ?? []).filter((e) => (e.service_id ?? null) === serviceId)
    for (const e of sameService) {
      const merged = mergeWaitlistRange(e as { date_from: string; date_to: string }, v)
      if (merged) {
        const { error } = await supabase.from('waitlist_entries')
          .update({ ...merged, client_name: v.name }).eq('id', e.id)
        if (error) throw error
        return json({ ok: true })
      }
    }
    if ((mine ?? []).length >= WAITLIST_ENTRIES_PER_CLIENT) {
      return json({ error: 'too_many_entries', message: 'You are already on this waitlist for several dates.' }, 409)
    }

    const { count } = await supabase
      .from('waitlist_entries').select('id', { count: 'exact', head: true }).eq('profile_id', profileId)
    if ((count ?? 0) >= MAX_ENTRIES_PER_STUDIO) return json(UNAVAILABLE, 404)

    const { error } = await supabase.from('waitlist_entries').insert({
      profile_id: profileId,
      service_id: serviceId,
      service_name: serviceName,
      client_name: v.name,
      client_email: v.email,
      date_from: v.dateFrom,
      date_to: v.dateTo,
    })
    if (error) throw error
    return json({ ok: true })
  } catch (e) {
    console.error('[waitlist] failed', e instanceof Error ? e.message : String(e))
    return json({ error: 'server_error', message: 'Something went wrong. Please try again.' }, 500)
  }
})
