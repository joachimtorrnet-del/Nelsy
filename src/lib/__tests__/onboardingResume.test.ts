import { describe, it, expect } from 'vitest';
import { hasPhone, isPlaceholderName, mergeAnswers, readSignupAnswers, resumeStep, splitPhone } from '../onboardingResume';

const marker = { source: 'web', started_at: '2026-12-04T10:00:00Z' };
const fresh = { slug: 'ines', full_name: 'ines', phone: '', onboarding_answers: marker };
const withDetails = { slug: 'ines', full_name: 'Ines Martin', phone: '+33 612345678' };

describe('resumeStep', () => {
  it('sends a profile that could not be loaded to the trial screen', () => {
    expect(resumeStep(null)).toBe('trial');
    expect(resumeStep(undefined)).toBe('trial');
  });

  it('resumes at details while the name is the username placeholder', () => {
    expect(resumeStep(fresh)).toBe('details');
    expect(resumeStep({ ...fresh, onboarding_answers: null })).toBe('details');
    expect(resumeStep({ ...fresh, phone: '+33 612345678' })).toBe('details');
    expect(resumeStep({ slug: 'ines', full_name: 'User', phone: null, onboarding_answers: null })).toBe('details');
  });

  it('does not send her back to details for a missing phone (the phone is optional)', () => {
    expect(resumeStep({ ...fresh, full_name: 'Ines Martin' })).toBe('categories');
    expect(resumeStep({ ...fresh, full_name: 'Ines Martin', phone: '' })).toBe('categories');
  });

  it('accepts a name equal to the username once the details screen saved it', () => {
    const answers = { ...marker, details_at: '2026-12-04T10:01:00Z' };
    expect(resumeStep({ slug: 'ines', full_name: 'ines', phone: '+33 612345678', onboarding_answers: answers })).toBe('categories');
  });

  it('resumes at the first unanswered question', () => {
    const at = (answers: Record<string, unknown>) => resumeStep({ ...withDetails, onboarding_answers: { ...marker, ...answers } });
    expect(at({})).toBe('categories');
    expect(at({ categories: [] })).toBe('categories');
    expect(at({ categories: ['not_a_category'] })).toBe('categories');
    expect(at({ categories: ['nails'] })).toBe('booking_method');
    expect(at({ categories: ['nails'], booking_method: 'dms_texts' })).toBe('clients_per_week');
    expect(at({ categories: ['nails'], booking_method: 'dms_texts', clients_per_week: '6_15' })).toBe('first_goal');
    expect(at({ categories: ['nails'], booking_method: 'dms_texts', clients_per_week: 'lots' })).toBe('clients_per_week');
    expect(at({ categories: ['nails'], booking_method: 'dms_texts', clients_per_week: '6_15', first_goal: 'online_booking' })).toBe('referral');
    // An earlier question left empty wins over later answers
    expect(at({ categories: ['nails'], clients_per_week: '6_15', first_goal: 'online_booking' })).toBe('booking_method');
  });

  it('goes to the trial screen once the questions are finished', () => {
    const done = { ...marker, categories: ['nails'], booking_method: 'dms_texts', clients_per_week: '6_15', first_goal: 'online_booking', referred_by: null, answered_at: '2026-12-04T10:05:00Z' };
    expect(resumeStep({ ...withDetails, onboarding_answers: done })).toBe('trial');
    // The app finishes with source "app" and answered_at
    expect(resumeStep({ ...withDetails, onboarding_answers: { ...done, source: 'app' } })).toBe('trial');
    // Finished, even when a question was left out
    expect(resumeStep({ ...withDetails, onboarding_answers: { ...marker, answered_at: '2026-12-04T10:05:00Z' } })).toBe('trial');
  });

  it('never sends an account created before this flow through the details or the questions', () => {
    expect(resumeStep({ slug: 'maya', full_name: 'Maya Lopez', phone: null, onboarding_answers: null })).toBe('trial');
    expect(resumeStep({ slug: 'maya', full_name: 'Maya Lopez', phone: '', onboarding_answers: { setup: { completed_at: '2026-11-28T10:00:00Z' } } })).toBe('trial');
    expect(resumeStep({ slug: 'maya', full_name: 'Maya Lopez', phone: '+1 4155550100' })).toBe('trial');
  });

  it('asks an old account only for its details when its name is still the placeholder', () => {
    expect(resumeStep({ slug: 'maya', full_name: 'maya', phone: '+1 4155550100', onboarding_answers: null })).toBe('details');
    // Details saved by the flow, no creation marker: no questions
    expect(resumeStep({ slug: 'maya', full_name: 'Maya Lopez', phone: '+1 4155550100', onboarding_answers: { details_at: '2026-12-04T10:01:00Z' } })).toBe('trial');
  });
});

describe('readSignupAnswers', () => {
  it('returns empty answers for anything that is not an object', () => {
    for (const raw of [null, undefined, 'x', 3, []]) {
      expect(readSignupAnswers(raw)).toEqual({
        categories: [], booking_method: '', clients_per_week: '', first_goal: '', referred_by: '', started: false, detailsSaved: false, answered: false,
      });
    }
  });

  it('keeps known choices only, at most two distinct categories', () => {
    const a = readSignupAnswers({ categories: ['nails', 'nails', 'x', 'gelx', 'hair'], booking_method: 'fax', clients_per_week: '30_plus', first_goal: 4, referred_by: 'ines', source: 'web' });
    expect(a.categories).toEqual(['nails', 'gelx']);
    expect(a.booking_method).toBe('');
    expect(a.clients_per_week).toBe('30_plus');
    expect(a.first_goal).toBe('');
    expect(a.referred_by).toBe('ines');
    expect(a.started).toBe(true);
    expect(a.answered).toBe(false);
  });
});

describe('mergeAnswers', () => {
  it('keeps the dashboard setup progress and earlier answers', () => {
    const current = { setup: { completed_at: '2026-11-28T10:00:00Z' }, categories: ['nails'], source: 'web' };
    expect(mergeAnswers(current, { booking_method: 'notebook' })).toEqual({ ...current, booking_method: 'notebook' });
  });

  it('starts from an empty object when nothing usable is stored', () => {
    expect(mergeAnswers(null, { source: 'web' })).toEqual({ source: 'web' });
    expect(mergeAnswers(['x'], { source: 'web' })).toEqual({ source: 'web' });
  });
});

describe('details helpers', () => {
  it('recognises the placeholder name', () => {
    expect(isPlaceholderName('ines', 'ines')).toBe(true);
    expect(isPlaceholderName('', 'ines')).toBe(true);
    expect(isPlaceholderName(null, 'ines')).toBe(true);
    expect(isPlaceholderName('User', 'ines')).toBe(true);
    expect(isPlaceholderName('Ines', 'ines')).toBe(false);
    expect(isPlaceholderName('Ines Martin', 'ines')).toBe(false);
  });

  it('needs six digits after the country code', () => {
    expect(hasPhone('+33 612345678')).toBe(true);
    expect(hasPhone('+1 415555')).toBe(true);
    expect(hasPhone('0612345678')).toBe(true);
    expect(hasPhone('+33 12345')).toBe(false);
    expect(hasPhone('+33')).toBe(false);
    expect(hasPhone('')).toBe(false);
    expect(hasPhone(null)).toBe(false);
  });

  it('splits a stored phone into dial code and national digits', () => {
    const codes = ['+1', '+33', '+351', '+35'];
    expect(splitPhone('+33 612345678', codes, '+1')).toEqual({ code: '+33', national: '612345678' });
    expect(splitPhone('+33 6 12 34 56 78', codes, '+1')).toEqual({ code: '+33', national: '612345678' });
    expect(splitPhone('+33612345678', codes, '+1')).toEqual({ code: '+33', national: '612345678' });
    expect(splitPhone('+351912345678', codes, '+1')).toEqual({ code: '+351', national: '912345678' });
    expect(splitPhone('0612345678', codes, '+33')).toEqual({ code: '+33', national: '0612345678' });
    expect(splitPhone('+999123456', codes, '+1')).toEqual({ code: '+1', national: '999123456' });
    expect(splitPhone('', codes, '+1')).toEqual({ code: '+1', national: '' });
    expect(splitPhone(null, codes, '+1')).toEqual({ code: '+1', national: '' });
  });
});
