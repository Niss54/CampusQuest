import { describe, expect, it } from 'vitest';
import { id, key, oneOf, optionalText, rupees, slugSchema, text, wholeNumber } from './common.js';

describe('shared schema helpers', () => {
  it('trims text and enforces min/max lengths and required errors', () => {
    const title = text('Title', 3, 10);
    expect(title.parse('  Chai  ')).toBe('Chai');
    expect(() => title.parse('  ab  ')).toThrow('Title must be at least 3 characters');
    expect(() => title.parse('12345678901')).toThrow('Title must be at most 10 characters');
    expect(() => title.parse(undefined)).toThrow('Title is required');
    expect(() => title.parse(123)).toThrow('Title must be text');

    const nonEmpty = text('Name', 1, 5);
    expect(() => nonEmpty.parse('   ')).toThrow("Name can't be empty");
  });

  it('handles optionalText and non-empty id identifiers', () => {
    const note = optionalText('Note', 12);
    expect(note.parse(undefined)).toBeUndefined();
    expect(note.parse('  hello  ')).toBe('hello');
    expect(note.parse('   ')).toBe('');
    expect(() => note.parse('1234567890123')).toThrow('Note must be at most 12 characters');
    expect(() => note.parse(42)).toThrow('Note must be text');

    const placeId = id('Place ID');
    expect(placeId.parse('  seed-01  ')).toBe('seed-01');
    expect(() => placeId.parse('   ')).toThrow("Place ID can't be empty");
    expect(() => placeId.parse('x'.repeat(65))).toThrow('Place ID must be at most 64 characters');
  });

  it('validates kebab-case slugs and snake_case keys', () => {
    expect(slugSchema.parse('  bh1-night-canteen  ')).toBe('bh1-night-canteen');
    expect(() => slugSchema.parse('BH1_Cafe')).toThrow('Slug can only use lowercase letters');
    expect(() => slugSchema.parse('double--hyphen')).toThrow('Slug can only use lowercase letters');

    const badgeKey = key('Badge key');
    expect(badgeKey.parse('  visit_places_1  ')).toBe('visit_places_1');
    expect(() => badgeKey.parse('Visit-Places')).toThrow('Badge key can only use lowercase');
  });

  it('enforces wholeNumber and rupees boundaries and rejects decimals/negatives', () => {
    const rating = wholeNumber('Rating', 1, 5);
    expect(rating.parse(1)).toBe(1);
    expect(rating.parse(5)).toBe(5);
    expect(() => rating.parse(0)).toThrow('Rating must be a whole number from 1 to 5');
    expect(() => rating.parse(6)).toThrow('Rating must be a whole number from 1 to 5');
    expect(() => rating.parse(2.5)).toThrow('Rating must be a whole number from 1 to 5');
    expect(() => rating.parse(Number.NaN)).toThrow('Rating must be a whole number from 1 to 5');

    const price = rupees('Price');
    expect(price.parse(0)).toBe(0);
    expect(price.parse(10000)).toBe(10000);
    expect(() => price.parse(-1)).toThrow("Price can't be negative");
    expect(() => price.parse(10001)).toThrow("Price can't be more than 10000");
    expect(() => price.parse(49.5)).toThrow('Price must be a whole number of rupees');
    expect(() => price.parse('50')).toThrow('Price must be a number');
  });

  it('validates enum values with oneOf', () => {
    const role = oneOf('Role', ['student', 'moderator'] as const);
    expect(role.parse('student')).toBe('student');
    expect(role.parse('moderator')).toBe('moderator');
    expect(() => role.parse('admin')).toThrow('Role must be one of: student, moderator');
  });
});
