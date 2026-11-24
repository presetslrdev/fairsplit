import { calculateExpenseShares } from '../domain/split';
import { DomainError, type Cents, type Expense, type Group, type SplitRule } from '../domain/types';
import {
  exportStateAsJson,
  importStateFromJson,
  loadGroupsFromStorage,
  saveGroupsToStorage,
} from '../storage/localStorageAdapter';

export interface AppState {
  readonly groups: readonly Group[];
}

type Listener = (state: AppState) => void;

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export class AppStore {
  private state: AppState;
  private readonly listeners = new Set<Listener>();

  constructor(initialGroups: readonly Group[]) {
    this.state = {
      groups: loadGroupsFromStorage(initialGroups),
    };
  }

  getState(): AppState {
    return this.state;
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getGroupById(groupId: string): Group | undefined {
    return this.state.groups.find((group) => group.id === groupId);
  }

  createGroup(name: string, currency: string, memberNames: readonly string[]): Group {
    const cleanName = name.trim();
    const cleanCurrency = currency.trim().toUpperCase() || 'RUB';
    if (!cleanName) {
      throw new DomainError('INVALID_GROUP', 'Название группы не может быть пустым');
    }

    const uniqueNames = [...new Set(memberNames.map((n) => n.trim()).filter(Boolean))];
    if (uniqueNames.length < 2) {
      throw new DomainError('INVALID_GROUP', 'Добавьте минимум двух участников');
    }

    const newGroup: Group = {
      id: createId('grp'),
      name: cleanName,
      currency: cleanCurrency,
      createdAt: new Date().toISOString(),
      members: uniqueNames.map((memberName) => ({
        id: createId('usr'),
        name: memberName,
      })),
      expenses: [],
    };

    this.commit([newGroup, ...this.state.groups]);
    return newGroup;
  }

  deleteGroup(groupId: string): void {
    this.commit(this.state.groups.filter((group) => group.id !== groupId));
  }

  addMember(groupId: string, memberName: string): void {
    const clean = memberName.trim();
    if (!clean) {
      throw new DomainError('INVALID_MEMBER', 'Имя участника не может быть пустым');
    }

    this.updateGroup(groupId, (group) => {
      if (group.members.some((m) => m.name.toLowerCase() === clean.toLowerCase())) {
        throw new DomainError('DUPLICATE_MEMBER', `Участник "${clean}" уже есть в группе`);
      }
      return {
        ...group,
        members: [...group.members, { id: createId('usr'), name: clean }],
      };
    });
  }

  addExpense(
    groupId: string,
    payload: {
      readonly title: string;
      readonly amountCents: Cents;
      readonly paidBy: string;
      readonly split: SplitRule;
    },
  ): Expense {
    const cleanTitle = payload.title.trim();
    if (!cleanTitle) {
      throw new DomainError('INVALID_EXPENSE', 'Укажите название расхода');
    }

    let createdExpense: Expense | undefined;
    this.updateGroup(groupId, (group) => {
      const memberIds = new Set(group.members.map((m) => m.id));
      if (!memberIds.has(payload.paidBy)) {
        throw new DomainError('UNKNOWN_PAYER', 'Выбранный плательщик не найден в группе');
      }

      // Validate split invariants before persisting.
      calculateExpenseShares(payload.amountCents, payload.split, memberIds);

      const expense: Expense = {
        id: createId('exp'),
        title: cleanTitle,
        amountCents: payload.amountCents,
        paidBy: payload.paidBy,
        createdAt: new Date().toISOString(),
        split: payload.split,
      };
      createdExpense = expense;

      return {
        ...group,
        expenses: [expense, ...group.expenses],
      };
    });

    if (!createdExpense) {
      throw new DomainError('GROUP_NOT_FOUND', `Группа "${groupId}" не найдена`);
    }
    return createdExpense;
  }

  deleteExpense(groupId: string, expenseId: string): void {
    this.updateGroup(groupId, (group) => ({
      ...group,
      expenses: group.expenses.filter((expense) => expense.id !== expenseId),
    }));
  }

  loadPreset(preset: Group): Group {
    const existing = this.state.groups.find((g) => g.id === preset.id);
    if (existing) {
      return existing;
    }
    this.commit([preset, ...this.state.groups]);
    return preset;
  }

  exportJson(): string {
    return exportStateAsJson(this.state.groups);
  }

  importJson(rawJson: string): void {
    const imported = importStateFromJson(rawJson);
    this.commit(imported);
  }

  private updateGroup(groupId: string, updater: (group: Group) => Group): void {
    let found = false;
    const nextGroups = this.state.groups.map((group) => {
      if (group.id !== groupId) {
        return group;
      }
      found = true;
      return updater(group);
    });

    if (!found) {
      throw new DomainError('GROUP_NOT_FOUND', `Группа "${groupId}" не найдена`);
    }
    this.commit(nextGroups);
  }

  private commit(groups: readonly Group[]): void {
    this.state = { groups };
    saveGroupsToStorage(groups);
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
