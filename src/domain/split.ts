import { DomainError, type Cents, type SplitRule } from './types';

export type ShareAllocation = ReadonlyMap<string, Cents>;

function ensurePositiveInt(value: number, code: string, message: string): void {
  if (!Number.isInteger(value) || value <= 0) {
    throw new DomainError(code, message);
  }
}

function assertUniqueMembers(memberIds: readonly string[]): void {
  const seen = new Set<string>();
  for (const id of memberIds) {
    if (seen.has(id)) {
      throw new DomainError('DUPLICATE_MEMBER', `Duplicate member id in split rule: "${id}"`);
    }
    seen.add(id);
  }
}

/**
 * Distributes `totalCents` across `weights` deterministically.
 * Remainder cents (after floor division) are assigned +1 cent to the first `remainder` entries
 * so the sum of allocations always equals `totalCents`.
 */
function allocateByWeights(
  totalCents: Cents,
  entries: readonly { readonly memberId: string; readonly weight: number }[],
): ShareAllocation {
  const totalWeight = entries.reduce((sum, entry) => sum + entry.weight, 0);
  if (totalWeight <= 0) {
    throw new DomainError('INVALID_WEIGHTS', 'Total split weight must be greater than zero');
  }

  const baseAllocations = entries.map((entry) => {
    const raw = (totalCents * entry.weight) / totalWeight;
    return {
      memberId: entry.memberId,
      cents: Math.floor(raw),
    };
  });

  const allocatedSum = baseAllocations.reduce((sum, item) => sum + item.cents, 0);
  let remainder = totalCents - allocatedSum;

  const result = new Map<string, Cents>();
  for (const item of baseAllocations) {
    const extra = remainder > 0 ? 1 : 0;
    if (remainder > 0) {
      remainder -= 1;
    }
    result.set(item.memberId, item.cents + extra);
  }

  return result;
}

/**
 * Calculates how much each member owes for a single expense.
 * Guarantees exact conservation of `amountCents` across all participants.
 */
export function calculateExpenseShares(
  amountCents: Cents,
  split: SplitRule,
  validMemberIds?: ReadonlySet<string>,
): ShareAllocation {
  ensurePositiveInt(
    amountCents,
    'INVALID_AMOUNT',
    `Expense amount must be a positive integer in cents, got ${String(amountCents)}`,
  );

  if (split.mode === 'equal') {
    if (split.participantIds.length === 0) {
      throw new DomainError('EMPTY_PARTICIPANTS', 'Equal split requires at least one participant');
    }
    assertUniqueMembers(split.participantIds);
    validateKnownMembers(split.participantIds, validMemberIds);

    return allocateByWeights(
      amountCents,
      split.participantIds.map((memberId) => ({ memberId, weight: 1 })),
    );
  }

  if (split.mode === 'exact') {
    if (split.entries.length === 0) {
      throw new DomainError('EMPTY_PARTICIPANTS', 'Exact split requires at least one entry');
    }
    const ids = split.entries.map((entry) => entry.memberId);
    assertUniqueMembers(ids);
    validateKnownMembers(ids, validMemberIds);

    let sum = 0;
    const result = new Map<string, Cents>();
    for (const entry of split.entries) {
      if (!Number.isInteger(entry.amountCents) || entry.amountCents < 0) {
        throw new DomainError(
          'INVALID_EXACT_AMOUNT',
          `Exact split amount for "${entry.memberId}" must be a non-negative integer`,
        );
      }
      sum += entry.amountCents;
      result.set(entry.memberId, entry.amountCents);
    }

    if (sum !== amountCents) {
      throw new DomainError(
        'EXACT_SUM_MISMATCH',
        `Exact split sum (${String(sum)}) does not match expense amount (${String(amountCents)})`,
      );
    }

    return result;
  }

  // split.mode === 'shares'
  if (split.entries.length === 0) {
    throw new DomainError('EMPTY_PARTICIPANTS', 'Shares split requires at least one entry');
  }
  const ids = split.entries.map((entry) => entry.memberId);
  assertUniqueMembers(ids);
  validateKnownMembers(ids, validMemberIds);

  for (const entry of split.entries) {
    if (!Number.isFinite(entry.shares) || entry.shares <= 0) {
      throw new DomainError(
        'INVALID_SHARES',
        `Share weight for "${entry.memberId}" must be a positive number`,
      );
    }
  }

  return allocateByWeights(
    amountCents,
    split.entries.map((entry) => ({ memberId: entry.memberId, weight: entry.shares })),
  );
}

function validateKnownMembers(
  memberIds: readonly string[],
  validMemberIds?: ReadonlySet<string>,
): void {
  if (!validMemberIds) {
    return;
  }
  for (const id of memberIds) {
    if (!validMemberIds.has(id)) {
      throw new DomainError('UNKNOWN_MEMBER', `Unknown member id "${id}" in split rule`);
    }
  }
}
