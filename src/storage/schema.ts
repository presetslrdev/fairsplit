import { DomainError, type Expense, type Group, type Member, type SplitRule } from '../domain/types';

export const CURRENT_SCHEMA_VERSION = 1;

export interface PersistedState {
  readonly schemaVersion: number;
  readonly groups: readonly Group[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new DomainError('INVALID_SCHEMA', `Expected non-empty string for "${field}"`);
  }
  return value.trim();
}

function parseMember(raw: unknown): Member {
  if (!isRecord(raw)) {
    throw new DomainError('INVALID_SCHEMA', 'Member must be an object');
  }
  return {
    id: assertNonEmptyString(raw.id, 'member.id'),
    name: assertNonEmptyString(raw.name, 'member.name'),
  };
}

function parseSplitRule(raw: unknown): SplitRule {
  if (!isRecord(raw)) {
    throw new DomainError('INVALID_SCHEMA', 'Split rule must be an object');
  }
  if (raw.mode === 'equal') {
    if (!Array.isArray(raw.participantIds)) {
      throw new DomainError('INVALID_SCHEMA', 'Equal split requires participantIds array');
    }
    return {
      mode: 'equal',
      participantIds: raw.participantIds.map((id, idx) =>
        assertNonEmptyString(id, `participantIds[${String(idx)}]`),
      ),
    };
  }

  if (raw.mode === 'exact') {
    if (!Array.isArray(raw.entries)) {
      throw new DomainError('INVALID_SCHEMA', 'Exact split requires entries array');
    }
    return {
      mode: 'exact',
      entries: raw.entries.map((entry, idx) => {
        if (!isRecord(entry) || typeof entry.amountCents !== 'number' || !Number.isInteger(entry.amountCents)) {
          throw new DomainError('INVALID_SCHEMA', `Invalid exact entry at index ${String(idx)}`);
        }
        return {
          memberId: assertNonEmptyString(entry.memberId, `entries[${String(idx)}].memberId`),
          amountCents: entry.amountCents,
        };
      }),
    };
  }

  if (raw.mode === 'shares') {
    if (!Array.isArray(raw.entries)) {
      throw new DomainError('INVALID_SCHEMA', 'Shares split requires entries array');
    }
    return {
      mode: 'shares',
      entries: raw.entries.map((entry, idx) => {
        if (!isRecord(entry) || typeof entry.shares !== 'number' || !Number.isFinite(entry.shares)) {
          throw new DomainError('INVALID_SCHEMA', `Invalid share entry at index ${String(idx)}`);
        }
        return {
          memberId: assertNonEmptyString(entry.memberId, `entries[${String(idx)}].memberId`),
          shares: entry.shares,
        };
      }),
    };
  }

  throw new DomainError('INVALID_SCHEMA', 'Unknown split mode');
}

function parseExpense(raw: unknown): Expense {
  if (!isRecord(raw)) {
    throw new DomainError('INVALID_SCHEMA', 'Expense must be an object');
  }
  if (typeof raw.amountCents !== 'number' || !Number.isInteger(raw.amountCents) || raw.amountCents <= 0) {
    throw new DomainError('INVALID_SCHEMA', 'Expense amountCents must be a positive integer');
  }
  return {
    id: assertNonEmptyString(raw.id, 'expense.id'),
    title: assertNonEmptyString(raw.title, 'expense.title'),
    amountCents: raw.amountCents,
    paidBy: assertNonEmptyString(raw.paidBy, 'expense.paidBy'),
    createdAt: assertNonEmptyString(raw.createdAt, 'expense.createdAt'),
    split: parseSplitRule(raw.split),
  };
}

function parseGroup(raw: unknown): Group {
  if (!isRecord(raw)) {
    throw new DomainError('INVALID_SCHEMA', 'Group must be an object');
  }
  if (!Array.isArray(raw.members) || !Array.isArray(raw.expenses)) {
    throw new DomainError('INVALID_SCHEMA', 'Group must contain members and expenses arrays');
  }
  return {
    id: assertNonEmptyString(raw.id, 'group.id'),
    name: assertNonEmptyString(raw.name, 'group.name'),
    currency: assertNonEmptyString(raw.currency, 'group.currency'),
    createdAt: assertNonEmptyString(raw.createdAt, 'group.createdAt'),
    members: raw.members.map(parseMember),
    expenses: raw.expenses.map(parseExpense),
  };
}

export function validatePersistedState(raw: unknown): PersistedState {
  if (!isRecord(raw)) {
    throw new DomainError('INVALID_SCHEMA', 'Root state must be a JSON object');
  }
  if (raw.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    throw new DomainError(
      'UNSUPPORTED_VERSION',
      `Unsupported schemaVersion: ${String(raw.schemaVersion)}`,
    );
  }
  if (!Array.isArray(raw.groups)) {
    throw new DomainError('INVALID_SCHEMA', 'Root state must include a groups array');
  }

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    groups: raw.groups.map(parseGroup),
  };
}
