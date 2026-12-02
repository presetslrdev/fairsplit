import { describe, expect, it } from 'vitest';
import { formatCents, parseCents } from '../../src/domain/money';
import { DomainError } from '../../src/domain/types';

describe('money helpers', () => {
  it('parses integer and decimal strings with dot or comma', () => {
    expect(parseCents('0')).toBe(0);
    expect(parseCents('15')).toBe(1500);
    expect(parseCents('12.3')).toBe(1230);
    expect(parseCents('12.34')).toBe(1234);
    expect(parseCents(' 99,05 ')).toBe(9905);
  });

  it('rejects negative, empty, or over-precise amounts', () => {
    expect(() => parseCents('')).toThrow(DomainError);
    expect(() => parseCents('-10')).toThrow(DomainError);
    expect(() => parseCents('12.345')).toThrow(DomainError);
    expect(() => parseCents('abc')).toThrow(DomainError);
  });

  it('formats positive, zero, and negative cents', () => {
    expect(formatCents(0)).toBe('0.00');
    expect(formatCents(1234, 'RUB')).toBe('12.34 RUB');
    expect(formatCents(-505, 'USD')).toBe('-5.05 USD');
  });

  it('throws on non-integer cents when formatting', () => {
    expect(() => formatCents(12.5)).toThrow(DomainError);
    expect(() => formatCents(Number.NaN)).toThrow(DomainError);
  });
});
