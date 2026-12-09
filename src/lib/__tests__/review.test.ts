import { describe, expect, it } from 'vitest';
import { mayAskForReview } from '../../mobile/lib/review';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.UTC(2027, 0, 15);

describe('App Store rating prompt rules', () => {
  it('waits a few days after the first launch', () => {
    expect(mayAskForReview({ now, firstOpen: null, lastAsk: null, alreadyAskedForThisMoment: false })).toBe(false);
    expect(mayAskForReview({ now, firstOpen: now - 1 * DAY, lastAsk: null, alreadyAskedForThisMoment: false })).toBe(false);
    expect(mayAskForReview({ now, firstOpen: now - 4 * DAY, lastAsk: null, alreadyAskedForThisMoment: false })).toBe(true);
  });

  it('asks once per moment', () => {
    expect(mayAskForReview({ now, firstOpen: now - 30 * DAY, lastAsk: null, alreadyAskedForThisMoment: true })).toBe(false);
  });

  it('leaves at least 120 days between two asks', () => {
    expect(mayAskForReview({ now, firstOpen: now - 300 * DAY, lastAsk: now - 60 * DAY, alreadyAskedForThisMoment: false })).toBe(false);
    expect(mayAskForReview({ now, firstOpen: now - 300 * DAY, lastAsk: now - 130 * DAY, alreadyAskedForThisMoment: false })).toBe(true);
  });
});
