import { describe, expect, it } from 'vitest';
import { cleanUsername } from '../username';
import { validatePassword } from '../../utils/validation';

describe('cleanUsername', () => {
  it('keeps Instagram-style handles readable', () => {
    expect(cleanUsername('Nails.By.Sam')).toBe('nails_by_sam');
    expect(cleanUsername('glow_studio-22')).toBe('glow_studio-22');
  });
  it('drops spaces instead of turning them into dashes (no more "tykeria-")', () => {
    expect(cleanUsername('tykeria ')).toBe('tykeria');
    expect(cleanUsername('nails by sam')).toBe('nailsbysam');
  });
  it('never starts with "-" or "_" (no more "-dollhouse_tips")', () => {
    expect(cleanUsername(' -dollhouse_tips')).toBe('dollhouse_tips');
    expect(cleanUsername('__x')).toBe('x');
  });
  it('removes characters a link cannot hold', () => {
    expect(cleanUsername('ines💅@nails!')).toBe('inesnails');
  });
});

describe('validatePassword', () => {
  it('asks for 8 characters and nothing else', () => {
    expect(validatePassword('lovenails').valid).toBe(true);
    expect(validatePassword('short').valid).toBe(false);
    expect(validatePassword('a'.repeat(73)).valid).toBe(false);
  });
});
