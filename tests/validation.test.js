import { describe, it, expect } from 'vitest';
import { normalizeTitle, normalizeMinutes } from '../validation.js';

describe('normalizeTitle', () => {
  it.each([2, 61])('rejects length %i', n => {
    expect(normalizeTitle('a'.repeat(n))).toBeNull();
  });

  it.each([3, 4, 59, 60])('accepts length %i', n => {
    const title = 'a'.repeat(n);
    expect(normalizeTitle(title)).toBe(title);
  });

  it('trims whitespace', () => {
    expect(normalizeTitle(' Борщ ')).toBe('Борщ');
  });

  it('keeps inner spaces', () => {
    expect(normalizeTitle(' Борщ  червоний ')).toBe('Борщ  червоний');
  });

  it.each([
    ['порожній рядок', ''],
    ['лише пробіли', ' '],
    ['null', null],
    ['число 42', 42]
  ])('rejects invalid input: %s', (_label, value) => {
    expect(normalizeTitle(value)).toBeNull();
  });
});

describe('normalizeMinutes', () => {
  it.each([1, 2, 239, 240])('accepts %i', n => {
    expect(normalizeMinutes(n)).toBe(n);
  });

  it.each([0, 241, -5])('rejects out of range %i', n => {
    expect(normalizeMinutes(n)).toBeNull();
  });

  it.each([
    ['NaN', NaN],
    ['Infinity', Infinity],
    ['-Infinity', -Infinity]
  ])('rejects non-finite number: %s', (_label, value) => {
    expect(normalizeMinutes(value)).toBeNull();
  });

  it('rejects fractional number', () => {
    expect(normalizeMinutes(1.5)).toBeNull();
  });

  it.each([
    ['рядок "30"', '30'],
    ['null', null],
    ['undefined', undefined],
    ['boolean true', true]
  ])('rejects wrong type: %s', (_label, value) => {
    expect(normalizeMinutes(value)).toBeNull();
  });
});
