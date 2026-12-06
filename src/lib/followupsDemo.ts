// Demo data for client follow-ups. Used ONLY by template demo studios ("demo-..." ids, the mock
// studio), the app's demo mode and the dev sandboxes. The names are fictional examples and the
// public block labels them as example reviews. Never used for a real studio.
import type { FollowupsApi, ProReview, PublicReview, WaitlistEntry } from './followups';

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();
const dayKey = (offset: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};

export const DEMO_PUBLIC_REVIEWS: PublicReview[] = [
  { id: 'demo-r1', rating: 5, comment: 'Example review: my gel set lasted three weeks without a chip. Booking took a minute.', name: 'Example client A.', service: 'Gel manicure', created_at: daysAgo(3) },
  { id: 'demo-r2', rating: 5, comment: 'Example review: calm studio, very precise work, I loved the nude shade she suggested.', name: 'Example client B.', service: 'BIAB refill', created_at: daysAgo(9) },
  { id: 'demo-r3', rating: 4, comment: 'Example review: beautiful nail art, we ran ten minutes over but it was worth it.', name: 'Example client C.', service: 'Nail art', created_at: daysAgo(16) },
  { id: 'demo-r4', rating: 5, comment: null, name: 'Example client D.', service: 'Gel manicure', created_at: daysAgo(24) },
];

function demoReviews(): ProReview[] {
  return [
    { id: 'demo-pr1', booking_id: 'b1', rating: 5, comment: 'Example review: my gel set lasted three weeks without a chip.', reviewer_name: 'Example client A.', service_name: 'Gel manicure', is_hidden: false, created_at: daysAgo(3) },
    { id: 'demo-pr2', booking_id: 'b2', rating: 5, comment: 'Example review: calm studio, very precise work.', reviewer_name: 'Example client B.', service_name: 'BIAB refill', is_hidden: false, created_at: daysAgo(9) },
    { id: 'demo-pr3', booking_id: 'b3', rating: 2, comment: 'Example review: I waited 20 minutes before my appointment started.', reviewer_name: 'Example client C.', service_name: 'Nail art', is_hidden: true, created_at: daysAgo(12) },
    { id: 'demo-pr4', booking_id: 'b4', rating: 4, comment: null, reviewer_name: 'Example client D.', service_name: 'Gel manicure', is_hidden: false, created_at: daysAgo(20) },
  ];
}

function demoWaitlist(): WaitlistEntry[] {
  return [
    { id: 'demo-w1', service_id: 'svc-gel', service_name: 'Gel manicure', client_name: 'Example client E.', client_email: 'client.e@example.com', date_from: dayKey(0), date_to: dayKey(0), notify_count: 0, last_notified_at: null, created_at: daysAgo(1) },
    { id: 'demo-w2', service_id: 'svc-builder', service_name: 'BIAB refill', client_name: 'Example client F.', client_email: 'client.f@example.com', date_from: dayKey(0), date_to: dayKey(3), notify_count: 1, last_notified_at: daysAgo(0.5), created_at: daysAgo(2) },
    { id: 'demo-w3', service_id: 'svc-gel', service_name: 'Gel manicure', client_name: 'Example client G.', client_email: 'client.g@example.com', date_from: dayKey(5), date_to: dayKey(6), notify_count: 0, last_notified_at: null, created_at: daysAgo(1) },
  ];
}

/** In-memory follow-ups for the app demo and the dev sandboxes. */
export function createDemoFollowupsApi(): FollowupsApi {
  let reviews = demoReviews();
  let waitlist = demoWaitlist();
  const wait = () => new Promise((r) => setTimeout(r, 150));
  return {
    async listWaitlist() { await wait(); return waitlist.map((e) => ({ ...e })); },
    async removeWaitlistEntry(id) { await wait(); waitlist = waitlist.filter((e) => e.id !== id); },
    async listReviews() { await wait(); return reviews.map((r) => ({ ...r })); },
    async setReviewHidden(id, hidden) { await wait(); reviews = reviews.map((r) => (r.id === id ? { ...r, is_hidden: hidden } : r)); },
  };
}
