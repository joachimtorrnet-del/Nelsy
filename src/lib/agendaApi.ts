// Data access of the pro agenda. The dashboard uses `agendaApi` (Supabase, the same
// queries and mutations the Bookings tab already used); the dev sandbox passes an
// in-memory implementation (see agendaDemo.ts).
import { supabase } from './supabase';
import type { DbAvailabilityRow, DbBookingRow, DbClosedDateRow, DbServiceRow } from './supabase';
import {
  completeBooking, confirmBooking, createService, getAvailabilities, getBookings, updateBooking,
} from './supabase-queries';
import { fetchVideoLinksForProfile } from './onlineSessions';
import type { AgendaBooking, AgendaGuarantee, AgendaService, AvailabilityWindow, BookingStatus, ClosedDate, DayKey, TimeBlock } from './agenda';
import { clientKey } from './agenda';
import type { BookingAddon } from './addons';
import { fetchAddonsByService } from './addonsApi';
import { chargeBookingFee } from './noShow';
import type { ChargeFeeResult, FeeKind } from './noShow';

export interface AgendaData {
  bookings: AgendaBooking[];
  services: AgendaService[];
  availability: AvailabilityWindow[];
  closedDates: ClosedDate[];
  /** Blocked parts of a day (whole days are in closedDates). */
  blocks: TimeBlock[];
}

export interface NewBookingInput {
  profileId: string;
  serviceId: string;
  durationMin: number;
  price: number;
  startIso: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  /** The pro's currency (ISO code). Stored on the booking so it does not fall back to the DB default. */
  currency?: string;
  /** Extras she added. durationMin and price already include them. */
  addons?: BookingAddon[];
}

export interface NewServiceInput {
  profileId: string;
  name: string;
  durationMin: number;
  price: number;
}

export interface AgendaApi {
  /** False in the dev sandbox: panels that talk to Supabase on their own are not mounted. */
  live: boolean;
  load(profileId: string): Promise<AgendaData>;
  /** Resolves 'conflict' when the database refuses an overlap, throws on any other error. */
  createBooking(input: NewBookingInput): Promise<'ok' | 'conflict'>;
  createService(input: NewServiceInput): Promise<AgendaService>;
  confirm(id: string): Promise<void>;
  /** by: who cancelled. 'client' when she told the pro (it can make a late-cancellation fee chargeable). */
  cancel(id: string, by?: 'pro' | 'client'): Promise<void>;
  /** Charges a no-show or late-cancellation fee on the card on file (edge function charge-booking-fee). */
  chargeFee(bookingId: string, kind: FeeKind): Promise<ChargeFeeResult>;
  complete(id: string): Promise<void>;
  /**
   * Checkout: finishes the appointment and, when she was paid at the studio, records that payment
   * in the same gesture (the same row as "Record a payment"). method null = not paid yet.
   */
  checkout(profileId: string, id: string, amount: number, method: 'cash' | 'card_external' | null): Promise<void>;
  /** The client did not come. The slot no longer blocks the calendar. */
  noShow(id: string): Promise<void>;
  /** Undo a no-show. Resolves 'conflict' when another booking has taken the slot since. */
  undoNoShow(id: string): Promise<'ok' | 'conflict'>;
  /** Saves the private note of an appointment; an empty note removes it. */
  saveNote(profileId: string, bookingId: string, note: string): Promise<void>;
  reschedule(id: string, startIso: string): Promise<'ok' | 'conflict'>;
  addClosedDate(profileId: string, day: DayKey, reason: string | null): Promise<void>;
  removeClosedDate(id: string): Promise<void>;
  /** Blocks part of a day: get_available_slots stops offering the slots that overlap it. */
  addBlock(profileId: string, startIso: string, endIso: string, reason: string | null): Promise<void>;
  removeBlock(id: string): Promise<void>;
}

/** Postgres exclusion_violation raised by the bookings_no_overlap constraint. */
const OVERLAP = '23P01';

export function timeToMinutes(value: string): number {
  const [h, m] = value.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function toAgendaService(s: Pick<DbServiceRow, 'id' | 'name' | 'duration_minutes' | 'price_total' | 'active' | 'location_type'>): AgendaService {
  return {
    id: s.id,
    name: s.name,
    durationMin: Number(s.duration_minutes) || 60,
    price: Number(s.price_total) || 0,
    online: s.location_type === 'online',
    active: s.active !== false,
  };
}

/**
 * A booking row as the agenda shows it. Returns null for rows that are not appointments:
 * expired checkouts, and pending checkouts whose hold has run out.
 */
export function toAgendaBooking(
  b: DbBookingRow & { payment_status?: string | null },
  services: Map<string, AgendaService>,
  videoLinks: Map<string, string>,
  paidByBooking: Map<string, number>,
  now: Date,
): AgendaBooking | null {
  const status = b.status as BookingStatus;
  if (status === 'expired') return null;
  if (status === 'pending' && b.expires_at && new Date(b.expires_at) <= now) return null;

  const service = b.service_id ? services.get(b.service_id) : undefined;
  const start = new Date(b.booking_datetime);
  const durationMin = Number(b.duration_minutes) || service?.durationMin || 60;
  const end = b.booking_end_datetime ? new Date(b.booking_end_datetime) : new Date(start.getTime() + durationMin * 60_000);
  const price = Number(b.price_total) || 0;

  // Money received: the payments ledger when it has rows, otherwise the booking's own payment status.
  let paid = paidByBooking.get(b.id);
  if (paid === undefined) {
    paid = b.payment_status === 'paid' ? price
      : b.payment_status === 'deposit_paid' ? Number(b.deposit_paid) || 0
      : 0;
  }

  return {
    id: b.id,
    start,
    end,
    durationMin,
    clientName: b.client_name ?? '',
    clientEmail: b.client_email ?? '',
    clientPhone: b.client_phone ?? '',
    serviceId: b.service_id,
    serviceName: service?.name ?? 'Service',
    price,
    paid,
    status,
    online: !!service?.online,
    videoUrl: b.service_id ? videoLinks.get(b.service_id) ?? null : null,
    ...cancellationOf(b as unknown as Record<string, unknown>),
  };
}

function cancellationOf(b: Record<string, unknown>): Pick<AgendaBooking, 'cancelledAt' | 'cancelledBy'> {
  const at = typeof b.cancelled_at === 'string' ? new Date(b.cancelled_at) : null;
  return {
    cancelledAt: at && !Number.isNaN(at.getTime()) ? at : null,
    cancelledBy: typeof b.cancelled_by === 'string' ? b.cancelled_by : null,
  };
}

export function toAgendaGuarantee(r: Record<string, unknown>): AgendaGuarantee {
  const str = (v: unknown) => (typeof v === 'string' ? v : null);
  const amount = Number(r.fee_amount);
  return {
    paymentMethodId: str(r.stripe_payment_method_id),
    consentAt: str(r.consent_at),
    policy: r.policy ?? null,
    feeStatus: str(r.fee_status),
    feeAttempts: Number(r.fee_attempts) || 0,
    feeKind: str(r.fee_kind),
    feeAmount: r.fee_amount == null || !Number.isFinite(amount) ? null : amount,
    feeChargedAt: str(r.fee_charged_at),
    feeFailureCode: str(r.fee_failure_code),
    disputeStatus: str(r.dispute_status),
  };
}

export function toAvailability(rows: Pick<DbAvailabilityRow, 'day_of_week' | 'start_time' | 'end_time' | 'active'>[]): AvailabilityWindow[] {
  return rows
    .filter((r) => r.active !== false)
    .map((r) => ({ dayOfWeek: r.day_of_week, startMin: timeToMinutes(r.start_time), endMin: timeToMinutes(r.end_time) }))
    .filter((w) => w.endMin > w.startMin);
}

function client() {
  if (!supabase) throw new Error('Supabase not initialized');
  return supabase;
}

export const agendaApi: AgendaApi = {
  live: true,

  async load(profileId) {
    const db = client();
    const [servicesRes, bookingsRes, availabilityRes, closedRes, paymentsRes, notesRes, blocksRes, clientNotesRes] = await Promise.all([
      db.from('services').select('*').eq('profile_id', profileId).order('display_order', { ascending: true }),
      getBookings(profileId),
      getAvailabilities(profileId),
      db.from('closed_dates').select('id, closed_date, reason').eq('profile_id', profileId),
      db.from('booking_payments').select('booking_id, amount').eq('profile_id', profileId),
      db.from('booking_notes').select('booking_id, note').eq('profile_id', profileId),
      db.from('blocked_times').select('id, starts_at, ends_at, reason').eq('profile_id', profileId).order('starts_at', { ascending: true }),
      db.from('client_notes').select('client_key, note').eq('profile_id', profileId),
    ]);
    // Extras: what each booking chose, and what each service offers. Optional reads (empty
    // before the add-ons migration is applied): a failure never hides the calendar.
    const [bookingAddonsRes, addonsByService, guaranteesRes] = await Promise.all([
      db.from('booking_addons').select('booking_id, addon_id, name, price, duration_minutes').eq('profile_id', profileId).order('created_at', { ascending: true }),
      fetchAddonsByService(db, profileId, { activeOnly: true }),
      // Cards on file and fees (optional: empty before the no-show migration is applied).
      db.from('booking_guarantees')
        .select('booking_id, stripe_payment_method_id, consent_at, policy, fee_status, fee_attempts, fee_kind, fee_amount, fee_charged_at, fee_failure_code, dispute_status')
        .eq('profile_id', profileId),
    ]);
    const guaranteeByBooking = new Map<string, AgendaGuarantee>();
    for (const r of (guaranteesRes.data ?? []) as Record<string, unknown>[]) {
      guaranteeByBooking.set(String(r.booking_id), toAgendaGuarantee(r));
    }
    if (bookingsRes.error) throw bookingsRes.error;

    const serviceRows = (servicesRes.data ?? []) as DbServiceRow[];
    const services = serviceRows.map(toAgendaService).map((s) => {
      const addons = s.online ? undefined : addonsByService.get(s.id);
      return addons?.length ? { ...s, addons } : s;
    });
    const serviceMap = new Map(services.map((s) => [s.id, s]));
    // Private video links of online services (empty when she has none).
    const videoLinks = services.some((s) => s.online) ? await fetchVideoLinksForProfile(profileId) : new Map<string, string>();

    const paidByBooking = new Map<string, number>();
    for (const p of (paymentsRes.data ?? []) as { booking_id: string; amount: number }[]) {
      paidByBooking.set(p.booking_id, (paidByBooking.get(p.booking_id) ?? 0) + Number(p.amount));
    }

    // Notes are optional: a failed read must not hide the calendar.
    const noteByBooking = new Map<string, string>();
    for (const n of (notesRes.data ?? []) as { booking_id: string; note: string }[]) noteByBooking.set(n.booking_id, n.note);

    const addonsByBooking = new Map<string, BookingAddon[]>();
    for (const r of (bookingAddonsRes.data ?? []) as (BookingAddon & { booking_id: string })[]) {
      const list = addonsByBooking.get(r.booking_id) ?? [];
      list.push({ addon_id: r.addon_id, name: r.name, price: Number(r.price) || 0, duration_minutes: Number(r.duration_minutes) || 0 });
      addonsByBooking.set(r.booking_id, list);
    }

    const noteByClient = new Map<string, string>();
    for (const n of (clientNotesRes.data ?? []) as { client_key: string; note: string }[]) noteByClient.set(n.client_key, n.note);

    const now = new Date();
    const bookings = ((bookingsRes.data ?? []) as DbBookingRow[])
      .map((b) => toAgendaBooking(b, serviceMap, videoLinks, paidByBooking, now))
      .filter((b): b is AgendaBooking => b !== null)
      .map((b) => (noteByBooking.has(b.id) ? { ...b, note: noteByBooking.get(b.id) } : b))
      .map((b) => (addonsByBooking.has(b.id) ? { ...b, addons: addonsByBooking.get(b.id) } : b))
      .map((b) => (guaranteeByBooking.has(b.id) ? { ...b, guarantee: guaranteeByBooking.get(b.id) } : b))
      .map((b) => {
        const about = noteByClient.get(clientKey(b));
        return about ? { ...b, clientNote: about } : b;
      });

    return {
      bookings,
      services,
      availability: toAvailability((availabilityRes.data ?? []) as DbAvailabilityRow[]),
      closedDates: ((closedRes.data ?? []) as Pick<DbClosedDateRow, 'id' | 'closed_date' | 'reason'>[])
        .map((c) => ({ id: c.id, day: c.closed_date, reason: c.reason })),
      blocks: ((blocksRes.data ?? []) as { id: string; starts_at: string; ends_at: string; reason: string | null }[])
        .map((r) => ({ id: r.id, start: new Date(r.starts_at), end: new Date(r.ends_at), reason: r.reason })),
    };
  },

  // Same insert the "Add appointment" modal always did: a confirmed booking, nothing paid online.
  async createBooking(input) {
    const { data: created, error } = await client().from('bookings').insert({
      profile_id: input.profileId,
      client_name: input.clientName,
      client_email: input.clientEmail,
      client_phone: input.clientPhone,
      service_id: input.serviceId,
      duration_minutes: input.durationMin,
      booking_datetime: input.startIso,
      price_total: input.price,
      deposit_paid: 0,
      nelsy_fee: 0,
      status: 'confirmed',
      paid_at: new Date().toISOString(),
      ...(input.currency && /^[a-z]{3}$/i.test(input.currency) ? { currency: input.currency.toLowerCase() } : {}),
    }).select('id').single();
    if (error?.code === OVERLAP) return 'conflict';
    if (error) throw error;
    // The extras she added (price and minutes are already in the booking itself). A failure here
    // only loses the list shown on the booking, never the appointment.
    if (input.addons?.length && created?.id) {
      const { error: addonsError } = await client().from('booking_addons').insert(input.addons.map((a) => ({
        booking_id: created.id, profile_id: input.profileId, addon_id: a.addon_id,
        name: a.name.slice(0, 80), price: a.price, duration_minutes: a.duration_minutes,
      })));
      if (addonsError) console.error('Saving the extras of the booking failed:', addonsError.message);
    }
    return 'ok';
  },

  // Same insert as the offer editor (createService), with its defaults for a service paid at the studio.
  async createService(input) {
    const { data, error } = await createService({
      profile_id: input.profileId,
      name: input.name,
      description: '',
      image_url: null,
      price_total: input.price,
      deposit_amount: 0,
      payment_mode: 'on_arrival',
      on_arrival_methods: ['cash', 'card'],
      duration_minutes: input.durationMin,
      category: 'Nails',
      active: true,
      is_featured: false,
      card_style: 'callout',
      card_subtitle: null,
      card_cta_text: null,
    });
    if (error) throw error;
    return toAgendaService(data as DbServiceRow);
  },

  async confirm(id) {
    const { error } = await confirmBooking(id);
    if (error) throw error;
  },

  async cancel(id, by = 'pro') {
    const { error } = await updateBooking(id, { status: 'cancelled', cancelled_by: by });
    if (error) throw error;
  },

  async chargeFee(bookingId, kind) {
    return chargeBookingFee(bookingId, kind);
  },

  async complete(id) {
    const { error } = await completeBooking(id);
    if (error) throw error;
  },

  async checkout(profileId, id, amount, method) {
    // The payment first: if it cannot be saved, the appointment stays open and she can try again.
    if (method && amount > 0) {
      const { error: payError } = await client().from('booking_payments').insert({ booking_id: id, profile_id: profileId, amount, method });
      if (payError) throw payError;
    }
    const { error } = await completeBooking(id);
    if (error) throw error;
  },

  async noShow(id) {
    const { error } = await updateBooking(id, { status: 'no_show' });
    if (error) throw error;
  },

  async undoNoShow(id) {
    const { error } = await updateBooking(id, { status: 'confirmed' });
    if (error?.code === OVERLAP) return 'conflict';
    if (error) throw error;
    return 'ok';
  },

  async saveNote(profileId, bookingId, note) {
    const text = note.trim().slice(0, 2000);
    const table = client().from('booking_notes');
    const { error } = text
      ? await table.upsert({ booking_id: bookingId, profile_id: profileId, note: text, updated_at: new Date().toISOString() })
      : await table.delete().eq('booking_id', bookingId);
    if (error) throw error;
  },

  async reschedule(id, startIso) {
    const { error } = await updateBooking(id, { booking_datetime: startIso });
    if (error?.code === OVERLAP) return 'conflict';
    if (error) throw error;
    return 'ok';
  },

  async addClosedDate(profileId, day, reason) {
    const { error } = await client().from('closed_dates').insert({ profile_id: profileId, closed_date: day, reason });
    // 23505: that day is already closed, which is what she asked for.
    if (error && error.code !== '23505') throw error;
  },

  async addBlock(profileId, startIso, endIso, reason) {
    const { error } = await client().from('blocked_times').insert({ profile_id: profileId, starts_at: startIso, ends_at: endIso, reason });
    if (error) throw error;
  },

  async removeBlock(id) {
    const { error } = await client().from('blocked_times').delete().eq('id', id);
    if (error) throw error;
  },

  async removeClosedDate(id) {
    const { error } = await client().from('closed_dates').delete().eq('id', id);
    if (error) throw error;
  },
};
