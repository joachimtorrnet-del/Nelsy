// Display only: names of the extras chosen on a booking (booking_addons), for emails.
// Never throws; returns [] when there are none or the read fails.

interface AddonNamesClient {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        order(column: string, opts: { ascending: boolean }): PromiseLike<{ data: unknown; error: unknown }>
      }
    }
  }
}

export async function fetchBookingAddonNames(client: AddonNamesClient, bookingId: string): Promise<string[]> {
  try {
    const { data, error } = await client
      .from('booking_addons')
      .select('name')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: true })
    if (error || !Array.isArray(data)) return []
    return data.map((r) => String((r as { name?: unknown }).name ?? '')).filter(Boolean)
  } catch {
    return []
  }
}
