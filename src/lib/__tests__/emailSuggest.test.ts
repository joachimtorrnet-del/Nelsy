import { describe, it, expect } from 'vitest';
import { suggestEmail } from '../emailSuggest';

describe('suggestEmail', () => {
  it('fixes a misspelled provider and a misspelled ending together', () => {
    expect(suggestEmail('sarah@gmial.con')).toBe('sarah@gmail.com');
  });

  it.each([
    ['sarah@gmial.com', 'sarah@gmail.com'],
    ['sarah@gmai.com', 'sarah@gmail.com'],
    ['sarah@gamil.com', 'sarah@gmail.com'],
    ['sarah@gmal.com', 'sarah@gmail.com'],
    ['sarah@gnail.com', 'sarah@gmail.com'],
    ['sarah@gmaill.com', 'sarah@gmail.com'],
    ['sarah@hotmial.com', 'sarah@hotmail.com'],
    ['sarah@hotmal.com', 'sarah@hotmail.com'],
    ['sarah@yahooo.com', 'sarah@yahoo.com'],
    ['sarah@yaho.com', 'sarah@yahoo.com'],
    ['sarah@iclould.com', 'sarah@icloud.com'],
    ['sarah@icoud.com', 'sarah@icloud.com'],
    ['sarah@icloud.co', 'sarah@icloud.com'],
    ['sarah@outlok.com', 'sarah@outlook.com'],
    ['sarah@comcast.com', 'sarah@comcast.net'],
  ])('provider slip: %s', (typed, meant) => {
    expect(suggestEmail(typed)).toBe(meant);
  });

  it.each([
    ['sarah@gmail.con', 'sarah@gmail.com'],
    ['sarah@gmail.cmo', 'sarah@gmail.com'],
    ['sarah@gmail.co', 'sarah@gmail.com'],
    ['sarah@gmail.comm', 'sarah@gmail.com'],
    ['sarah@yahoo.con', 'sarah@yahoo.com'],
    ['sarah@yahoo.co', 'sarah@yahoo.com'],
    ['sarah@hotmail.cmo', 'sarah@hotmail.com'],
    ['sarah@outlook.cm', 'sarah@outlook.com'],
    ['sarah@aol.con', 'sarah@aol.com'],
  ])('ending slip: %s', (typed, meant) => {
    expect(suggestEmail(typed)).toBe(meant);
  });

  it('fixes a comma, a doubled dot or a missing ending on a known provider', () => {
    expect(suggestEmail('sarah@gmail,com')).toBe('sarah@gmail.com');
    expect(suggestEmail('sarah@gmail..com')).toBe('sarah@gmail.com');
    expect(suggestEmail('sarah@gmail.com.')).toBe('sarah@gmail.com');
    expect(suggestEmail('sarah@gmail')).toBe('sarah@gmail.com');
    expect(suggestEmail('sarah@gmailcom')).toBe('sarah@gmail.com');
  });

  it('keeps the part before the @ exactly as typed', () => {
    expect(suggestEmail('Sarah.O+nails@GMIAL.COM')).toBe('Sarah.O+nails@gmail.com');
    expect(suggestEmail('  sarah@gmial.com ')).toBe('sarah@gmail.com');
  });

  it.each([
    'sarah@gmail.com',
    'Sarah@Gmail.com',
    'sarah@yahoo.com',
    'sarah@yahoo.co.uk',
    'sarah@yahoo.fr',
    'sarah@hotmail.fr',
    'sarah@hotmail.co.uk',
    'sarah@outlook.com',
    'sarah@icloud.com',
    'sarah@me.com',
    'sarah@live.com',
    'sarah@aol.com',
    'sarah@comcast.net',
    // Real providers one slip away from a bigger one
    'sarah@mail.com',
    'sarah@ymail.com',
    'sarah@gmx.com',
    'sarah@email.com',
    'sarah@googlemail.com',
    // Her own domain: nothing to say
    'sarah@studio-sarah.com',
    'sarah@nails.co',
    'sarah@lelandbeauty.co',
    'sarah@university.edu',
  ])('says nothing about %s', (email) => {
    expect(suggestEmail(email)).toBeNull();
  });

  it('says nothing about something that is not an address yet', () => {
    expect(suggestEmail('')).toBeNull();
    expect(suggestEmail('sarah')).toBeNull();
    expect(suggestEmail('sarah@')).toBeNull();
    expect(suggestEmail('@gmail.com')).toBeNull();
    expect(suggestEmail('sarah@unknownplace')).toBeNull();
    expect(suggestEmail('sarah o@gmial.com')).toBeNull();
  });
});
