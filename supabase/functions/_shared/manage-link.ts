// Private link a client uses to cancel or move her booking (page /manage/<token>).
// Everything here is best effort: a missing link must never fail an email or a booking.

const SITE_URL = 'https://getnelsy.com'

/** The manage URL of a booking, or null when the pro switched client changes off or anything fails. */
// The callers use different supabase-js versions, so the client is typed loosely on purpose.
// deno-lint-ignore no-explicit-any
export async function manageUrlFor(supabase: any, bookingId: string | null | undefined): Promise<string | null> {
  if (!bookingId) return null
  try {
    const { data: booking } = await supabase
      .from('bookings')
      .select('id, profile_id')
      .eq('id', bookingId)
      .maybeSingle()
    if (!booking) return null
    const { data: profile } = await supabase
      .from('profiles')
      .select('client_changes_enabled')
      .eq('id', booking.profile_id)
      .maybeSingle()
    if (profile && profile.client_changes_enabled === false) return null
    const { data: row } = await supabase
      .from('booking_manage_tokens')
      .select('token')
      .eq('booking_id', bookingId)
      .maybeSingle()
    return row?.token ? `${SITE_URL}/manage/${row.token}` : null
  } catch (e) {
    console.error('[manage-link] lookup failed', e)
    return null
  }
}

/** Small centred link for client emails. Empty string when there is no link. */
export function manageLinkHtml(url: string | null): string {
  if (!url) return ''
  return `<div style="text-align:center;margin:0 0 20px"><a href="${url}" style="color:#111827;font-weight:600;font-size:14px;text-decoration:underline">Cancel or move this appointment</a></div>`
}
