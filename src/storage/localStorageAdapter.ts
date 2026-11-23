import type { Group } from '../domain/types';
import { CURRENT_SCHEMA_VERSION, validatePersistedState, type PersistedState } from './schema';

const STORAGE_KEY = 'fairsplit:state:v1';

export function loadGroupsFromStorage(fallback: readonly Group[]): readonly Group[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }
    const parsed: unknown = JSON.parse(raw);
    const state = validatePersistedState(parsed);
    return state.groups;
  } catch {
    return fallback;
  }
}

export function saveGroupsToStorage(groups: readonly Group[]): void {
  try {
    const payload: PersistedState = {
      schemaVersion: CURRENT_SCHEMA_VERSION,
      groups,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private mode errors gracefully.
  }
}

export function exportStateAsJson(groups: readonly Group[]): string {
  const payload: PersistedState = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    groups,
  };
  return JSON.stringify(payload, null, 2);
}

export function importStateFromJson(rawJson: string): readonly Group[] {
  const parsed: unknown = JSON.parse(rawJson);
  const validated = validatePersistedState(parsed);
  return validated.groups;
}
