import { describe, expect, it } from 'vitest';
import { calculateMemberBalances, simplifyDebts } from '../../src/domain/settlement';
import { DomainError, type Expense, type Member } from '../../src/domain/types';

const alice: Member = { id: 'alice', name: 'Алиса' };
const bob: Member = { id: 'bob', name: 'Боб' };
const charlie: Member = { id: 'charlie', name: 'Чарли' };

describe('settlement & simplifyDebts', () => {
  it('returns empty transfers when there are no expenses or members', () => {
    expect(simplifyDebts([], [])).toEqual([]);
    expect(simplifyDebts([alice, bob], [])).toEqual([]);
  });

  it('settles a simple shared dinner among three members', () => {
    const expenses: Expense[] = [
      {
        id: 'e1',
        title: 'Ужин',
        amountCents: 3000,
        paidBy: 'alice',
        createdAt: '2026-11-20T18:00:00Z',
        split: { mode: 'equal', participantIds: ['alice', 'bob', 'charlie'] },
      },
    ];

    const balances = calculateMemberBalances([alice, bob, charlie], expenses);
    expect(balances).toEqual([
      { memberId: 'alice', paidCents: 3000, owedCents: 1000, netCents: 2000 },
      { memberId: 'bob', paidCents: 0, owedCents: 1000, netCents: -1000 },
      { memberId: 'charlie', paidCents: 0, owedCents: 1000, netCents: -1000 },
    ]);

    expect(simplifyDebts([alice, bob, charlie], expenses)).toEqual([
      { from: 'bob', to: 'alice', amountCents: 1000 },
      { from: 'charlie', to: 'alice', amountCents: 1000 },
    ]);
  });

  it('cancels out circular debts completely', () => {
    const expenses: Expense[] = [
      {
        id: 'e1',
        title: 'Такси',
        amountCents: 1000,
        paidBy: 'alice',
        createdAt: '2026-11-21T10:00:00Z',
        split: { mode: 'exact', entries: [{ memberId: 'bob', amountCents: 1000 }] },
      },
      {
        id: 'e2',
        title: 'Кофе',
        amountCents: 1000,
        paidBy: 'bob',
        createdAt: '2026-11-21T11:00:00Z',
        split: { mode: 'exact', entries: [{ memberId: 'charlie', amountCents: 1000 }] },
      },
      {
        id: 'e3',
        title: 'Билеты',
        amountCents: 1000,
        paidBy: 'charlie',
        createdAt: '2026-11-21T12:00:00Z',
        split: { mode: 'exact', entries: [{ memberId: 'alice', amountCents: 1000 }] },
      },
    ];

    expect(simplifyDebts([alice, bob, charlie], expenses)).toEqual([]);
  });

  it('minimizes transitive chain A -> B -> C into a single transfer A -> C', () => {
    const expenses: Expense[] = [
      {
        id: 'e1',
        title: 'Отель',
        amountCents: 2000,
        paidBy: 'charlie',
        createdAt: '2026-11-21T14:00:00Z',
        split: { mode: 'exact', entries: [{ memberId: 'bob', amountCents: 2000 }] },
      },
      {
        id: 'e2',
        title: 'Продукты',
        amountCents: 2000,
        paidBy: 'bob',
        createdAt: '2026-11-21T15:00:00Z',
        split: { mode: 'exact', entries: [{ memberId: 'alice', amountCents: 2000 }] },
      },
    ];

    expect(simplifyDebts([alice, bob, charlie], expenses)).toEqual([
      { from: 'alice', to: 'charlie', amountCents: 2000 },
    ]);
  });

  it('throws DomainError when expense payer is not in group members', () => {
    const expenses: Expense[] = [
      {
        id: 'e1',
        title: 'Ошибка',
        amountCents: 500,
        paidBy: 'unknown',
        createdAt: '2026-11-21T16:00:00Z',
        split: { mode: 'equal', participantIds: ['alice'] },
      },
    ];

    expect(() => simplifyDebts([alice, bob], expenses)).toThrow(DomainError);
  });
});
