// Client side of the page /manage/:token (edge function manage-booking).

export type ManageBlocked = 'disabled' | 'cancelled' | 'not_confirmed' | 'past' | 'too_late';

export interface ManagedBooking {
  studio: string;
  slug: string | null;
  service: string;
  start: string;
  end: string;
  duration_minutes: number;
  timezone: string;
  status: string;
  client_first_name: string;
  can_change: boolean;
  /** False when she cannot move it (same rules as cancelling, plus the limit). Absent on older servers: use can_change. */
  can_move?: boolean;
  /** Moves she still has on this booking. */
  moves_left?: number;
  max_moves?: number;
  blocked: ManageBlocked | null;
  cutoff_hours: number;
  has_deposit: boolean;
  /** Inside the window with a card on file and a late-cancellation fee: she can still cancel, with a warning. */
  can_cancel_late?: boolean;
  /** The fee that may be charged then, formatted (e.g. "$20.00"). */
  late_cancel_fee?: string | null;
}

export type ManageResult =
  | { kind: 'ok'; booking: ManagedBooking }
  | { kind: 'not_found' }
  | { kind: 'not_allowed'; booking: ManagedBooking | null }
  | { kind: 'slot_taken'; slots: string[] }
  | { kind: 'error' };

const BASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

async function call(body: Record<string, unknown>): Promise<{ status: number; data: Record<string, unknown> }> {
  if (!BASE) throw new Error('Not configured');
  const res = await fetch(`${BASE}/functions/v1/manage-booking`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(ANON ? { apikey: ANON, Authorization: `Bearer ${ANON}` } : {}) },
    body: JSON.stringify(body),
  });
  let data: Record<string, unknown> = {};
  try { data = await res.json() as Record<string, unknown>; } catch { /* empty body */ }
  return { status: res.status, data };
}

function toResult(status: number, data: Record<string, unknown>): ManageResult {
  if (status === 200 && data.booking) return { kind: 'ok', booking: data.booking as ManagedBooking };
  if (status === 404) return { kind: 'not_found' };
  if (data.error === 'slot_taken') return { kind: 'slot_taken', slots: (data.slots as string[] | undefined) ?? [] };
  if (data.error === 'not_allowed') return { kind: 'not_allowed', booking: (data.booking as ManagedBooking | undefined) ?? null };
  return { kind: 'error' };
}

export async function loadManagedBooking(token: string): Promise<ManageResult> {
  try {
    const { status, data } = await call({ token, action: 'get' });
    return toResult(status, data);
  } catch {
    return { kind: 'error' };
  }
}

/** Free start times ("HH:MM", studio time) for a day. Empty on any failure. */
export async function loadManageSlots(token: string, date: string): Promise<string[]> {
  try {
    const { status, data } = await call({ token, action: 'slots', date });
    return status === 200 && Array.isArray(data.slots) ? (data.slots as string[]) : [];
  } catch {
    return [];
  }
}

export async function cancelManagedBooking(token: string): Promise<ManageResult> {
  try {
    const { status, data } = await call({ token, action: 'cancel' });
    return toResult(status, data);
  } catch {
    return { kind: 'error' };
  }
}

export async function moveManagedBooking(token: string, date: string, time: string): Promise<ManageResult> {
  try {
    const { status, data } = await call({ token, action: 'reschedule', date, time });
    return toResult(status, data);
  } catch {
    return { kind: 'error' };
  }
}

/** "YYYY-MM-DD" of an instant in a time zone. */
export function dayKeyInZone(instant: Date, timeZone: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}

/** The next `count` calendar days in the studio's time zone, starting today. */
export function upcomingDays(now: Date, timeZone: string, count: number): string[] {
  const [y, m, d] = dayKeyInZone(now, timeZone).split('-').map(Number);
  return Array.from({ length: count }, (_, i) => new Date(Date.UTC(y, m - 1, d + i)).toISOString().slice(0, 10));
}

/** "14:30" to "2:30 PM" or "14:30", following the device. */
export function slotLabel(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
