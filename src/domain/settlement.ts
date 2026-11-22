import { calculateExpenseShares } from './split';
import {
  DomainError,
  type Cents,
  type Expense,
  type Member,
  type MemberBalance,
  type Transfer,
} from './types';

/**
 * Computes paid, owed, and net balance (paid - owed) for every member in a group.
 * Positive netCents means the member should receive money; negative means they owe money.
 */
export function calculateMemberBalances(
  members: readonly Member[],
  expenses: readonly Expense[],
): MemberBalance[] {
  const memberIds = new Set<string>();
  for (const member of members) {
    if (memberIds.has(member.id)) {
      throw new DomainError('DUPLICATE_MEMBER', `Duplicate member id "${member.id}" in group`);
    }
    memberIds.add(member.id);
  }

  const paidMap = new Map<string, Cents>();
  const owedMap = new Map<string, Cents>();
  for (const member of members) {
    paidMap.set(member.id, 0);
    owedMap.set(member.id, 0);
  }

  for (const expense of expenses) {
    if (!memberIds.has(expense.paidBy)) {
      throw new DomainError(
        'UNKNOWN_PAYER',
        `Expense "${expense.title}" references unknown payer "${expense.paidBy}"`,
      );
    }

    paidMap.set(expense.paidBy, (paidMap.get(expense.paidBy) ?? 0) + expense.amountCents);

    const shares = calculateExpenseShares(expense.amountCents, expense.split, memberIds);
    for (const [memberId, shareCents] of shares) {
      owedMap.set(memberId, (owedMap.get(memberId) ?? 0) + shareCents);
    }
  }

  return members.map((member) => {
    const paidCents = paidMap.get(member.id) ?? 0;
    const owedCents = owedMap.get(member.id) ?? 0;
    return {
      memberId: member.id,
      paidCents,
      owedCents,
      netCents: paidCents - owedCents,
    };
  });
}

interface BalanceNode {
  memberId: string;
  amount: Cents;
}

/**
 * Computes a minimal list of transfers that settles all group debts.
 * Uses a greedy min-cash-flow matching of largest creditor and largest debtor.
 */
export function simplifyDebts(
  members: readonly Member[],
  expenses: readonly Expense[],
): Transfer[] {
  if (members.length === 0 || expenses.length === 0) {
    return [];
  }

  const balances = calculateMemberBalances(members, expenses);

  const creditors: BalanceNode[] = [];
  const debtors: BalanceNode[] = [];

  for (const balance of balances) {
    if (balance.netCents > 0) {
      creditors.push({ memberId: balance.memberId, amount: balance.netCents });
    } else if (balance.netCents < 0) {
      debtors.push({ memberId: balance.memberId, amount: -balance.netCents });
    }
  }

  // Sort descending by amount, then by memberId for deterministic output.
  const byAmountDesc = (a: BalanceNode, b: BalanceNode): number =>
    b.amount - a.amount || a.memberId.localeCompare(b.memberId);

  creditors.sort(byAmountDesc);
  debtors.sort(byAmountDesc);

  const transfers: Transfer[] = [];
  let cIdx = 0;
  let dIdx = 0;

  while (cIdx < creditors.length && dIdx < debtors.length) {
    const creditor = creditors[cIdx];
    const debtor = debtors[dIdx];
    if (!creditor || !debtor) {
      break;
    }

    const settled = Math.min(creditor.amount, debtor.amount);
    if (settled > 0) {
      transfers.push({
        from: debtor.memberId,
        to: creditor.memberId,
        amountCents: settled,
      });
    }

    creditor.amount -= settled;
    debtor.amount -= settled;

    if (creditor.amount === 0) {
      cIdx += 1;
    }
    if (debtor.amount === 0) {
      dIdx += 1;
    }
  }

  return transfers;
}
