import { describe, expect, it } from 'vitest';
import { DomainError } from '../../src/domain/types';
import { CURRENT_SCHEMA_VERSION, validatePersistedState } from '../../src/storage/schema';

describe('storage schema validation', () => {
  it('accepts a valid persisted state envelope', () => {
    const valid = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      groups: [
        {
          id: 'g1',
          name: 'Горы',
          currency: 'RUB',
          createdAt: '2026-11-23T10:00:00Z',
          members: [{ id: 'm1', name: 'Денис' }],
          expenses: [
            {
              id: 'e1',
              title: 'Ски-пасс',
              amountCents: 450000,
              paidBy: 'm1',
              createdAt: '2026-11-23T11:00:00Z',
              split: { mode: 'equal', participantIds: ['m1'] },
            },
          ],
        },
      ],
    };

    const result = validatePersistedState(valid);
    expect(result.groups).toHaveLength(1);
    expect(result.groups[0]?.name).toBe('Горы');
  });

  it('rejects unsupported schema version or malformed groups', () => {
    expect(() => validatePersistedState({ schemaVersion: 99, groups: [] })).toThrow(DomainError);
    expect(() => validatePersistedState({ schemaVersion: 1, groups: 'bad' })).toThrow(DomainError);
    expect(() => validatePersistedState(null)).toThrow(DomainError);
  });
});
