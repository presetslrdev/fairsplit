import { describe, expect, it } from 'vitest';
import { calculateExpenseShares } from '../../src/domain/split';
import { DomainError } from '../../src/domain/types';

describe('calculateExpenseShares', () => {
  it('splits evenly when divisible', () => {
    const shares = calculateExpenseShares(900, {
      mode: 'equal',
      participantIds: ['a', 'b', 'c'],
    });

    expect(Object.fromEntries(shares)).toEqual({ a: 300, b: 300, c: 300 });
  });

  it('distributes remainder cents deterministically in equal split', () => {
    const shares = calculateExpenseShares(100, {
      mode: 'equal',
      participantIds: ['a', 'b', 'c'],
    });

    expect(Object.fromEntries(shares)).toEqual({ a: 34, b: 33, c: 33 });
    const total = [...shares.values()].reduce((acc, v) => acc + v, 0);
    expect(total).toBe(100);
  });

  it('validates exact split sum against total expense amount', () => {
    const ok = calculateExpenseShares(1000, {
      mode: 'exact',
      entries: [
        { memberId: 'a', amountCents: 700 },
        { memberId: 'b', amountCents: 300 },
      ],
    });
    expect(Object.fromEntries(ok)).toEqual({ a: 700, b: 300 });

    expect(() =>
      calculateExpenseShares(1000, {
        mode: 'exact',
        entries: [
          { memberId: 'a', amountCents: 700 },
          { memberId: 'b', amountCents: 250 },
        ],
      }),
    ).toThrow(DomainError);
  });

  it('splits proportionally by shares and conserves total cents', () => {
    const shares = calculateExpenseShares(1000, {
      mode: 'shares',
      entries: [
        { memberId: 'a', shares: 2 },
        { memberId: 'b', shares: 1 },
        { memberId: 'c', shares: 1 },
      ],
    });

    expect(Object.fromEntries(shares)).toEqual({ a: 500, b: 250, c: 250 });
  });

  it('rejects duplicate members, unknown members, and non-positive amounts', () => {
    expect(() =>
      calculateExpenseShares(0, { mode: 'equal', participantIds: ['a'] }),
    ).toThrow(DomainError);

    expect(() =>
      calculateExpenseShares(500, { mode: 'equal', participantIds: ['a', 'a'] }),
    ).toThrow(DomainError);

    expect(() =>
      calculateExpenseShares(
        500,
        { mode: 'equal', participantIds: ['a', 'ghost'] },
        new Set(['a', 'b']),
      ),
    ).toThrow(DomainError);
  });
});
