import { DomainError, type Cents } from './types';

const AMOUNT_PATTERN = /^\d+(?:[.,]\d{1,2})?$/;

/**
 * Parses a human-entered decimal string (e.g. "123.45" or "123,4") into integer cents.
 * Throws DomainError on invalid format, negative numbers, or non-finite values.
 */
export function parseCents(raw: string): Cents {
  const trimmed = raw.trim();
  if (!AMOUNT_PATTERN.test(trimmed)) {
    throw new DomainError('INVALID_AMOUNT', `Invalid monetary amount: "${raw}"`);
  }

  const normalized = trimmed.replace(',', '.');
  const [wholePart = '0', fracPart = ''] = normalized.split('.');
  const whole = Number.parseInt(wholePart, 10);
  const paddedFrac = fracPart.padEnd(2, '0');
  const frac = Number.parseInt(paddedFrac, 10);
  const total = whole * 100 + frac;

  if (!Number.isSafeInteger(total) || total < 0) {
    throw new DomainError('AMOUNT_OVERFLOW', 'Monetary amount exceeds safe integer range');
  }

  return total;
}

/**
 * Formats integer cents into a fixed 2-decimal string with optional currency code.
 */
export function formatCents(cents: Cents, currency?: string): string {
  if (!Number.isFinite(cents) || !Number.isInteger(cents)) {
    throw new DomainError('INVALID_CENTS', `Expected integer cents, got ${String(cents)}`);
  }

  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const formatted = `${sign}${String(whole)}.${frac}`;

  return currency ? `${formatted} ${currency}` : formatted;
}
