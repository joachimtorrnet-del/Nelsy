// Choices of the signup questions. Same ids and emojis as the app (src/mobile/screens/Onboarding.tsx):
// the ids are stored in profiles.onboarding_answers, so they must never differ between web and app.
// Labels are translated in src/i18n/signup.ts.

export const CATEGORIES = [
  { id: 'nails', emoji: '💅', specialty: 'Nail technician' },
  { id: 'nail_art', emoji: '🎨', specialty: 'Nail artist' },
  { id: 'gelx', emoji: '✨', specialty: 'Nail technician' },
  { id: 'lashes', emoji: '👁️', specialty: 'Lash artist' },
  { id: 'brows', emoji: '🪮', specialty: 'Brow artist' },
  { id: 'makeup', emoji: '💄', specialty: 'Makeup artist' },
  { id: 'hair', emoji: '💇', specialty: 'Hair stylist' },
  { id: 'skin', emoji: '🧴', specialty: 'Esthetician' },
  { id: 'nail_education', emoji: '📚', specialty: 'Nail educator' },
  { id: 'beauty_content', emoji: '🎥', specialty: '' },
  { id: 'salon_owner', emoji: '🏪', specialty: 'Salon owner' },
  { id: 'other', emoji: '➕', specialty: '' },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const QUESTIONS = {
  booking_method: [
    { id: 'dms_texts', emoji: '💬' },
    { id: 'notebook', emoji: '📒' },
    { id: 'other_app', emoji: '📱' },
    { id: 'starting_out', emoji: '🐣' },
  ],
  clients_per_week: [
    { id: '0_5', emoji: '🌱' },
    { id: '6_15', emoji: '🙌' },
    { id: '16_30', emoji: '🔥' },
    { id: '30_plus', emoji: '🚀' },
  ],
  first_goal: [
    { id: 'online_booking', emoji: '📅' },
    { id: 'deposits_no_shows', emoji: '💳' },
    { id: 'get_paid_online', emoji: '💰' },
    { id: 'sell_guides', emoji: '📚' },
  ],
} as const;

export type QuestionStep = keyof typeof QUESTIONS;
export type ChoiceId<Q extends QuestionStep> = (typeof QUESTIONS)[Q][number]['id'];

/** Position of each question in the "Step n/5" counter (categories is 1, the referral screen is 5). */
export const QUESTION_NUMBER: Record<QuestionStep, number> = { booking_method: 2, clients_per_week: 3, first_goal: 4 };
export const QUESTION_TOTAL = 5;
