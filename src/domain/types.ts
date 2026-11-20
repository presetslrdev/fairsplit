/** Monetary amount stored in integer minor units (e.g. kopecks or cents). */
export type Cents = number;

export type SplitMode = 'equal' | 'exact' | 'shares';

export interface Member {
  readonly id: string;
  readonly name: string;
}

export interface ExactSplitEntry {
  readonly memberId: string;
  readonly amountCents: Cents;
}

export interface ShareSplitEntry {
  readonly memberId: string;
  readonly shares: number;
}

export type SplitRule =
  | {
      readonly mode: 'equal';
      readonly participantIds: readonly string[];
    }
  | {
      readonly mode: 'exact';
      readonly entries: readonly ExactSplitEntry[];
    }
  | {
      readonly mode: 'shares';
      readonly entries: readonly ShareSplitEntry[];
    };

export interface Expense {
  readonly id: string;
  readonly title: string;
  readonly amountCents: Cents;
  readonly paidBy: string;
  readonly createdAt: string;
  readonly split: SplitRule;
}

export interface Group {
  readonly id: string;
  readonly name: string;
  readonly currency: string;
  readonly createdAt: string;
  readonly members: readonly Member[];
  readonly expenses: readonly Expense[];
}

export interface MemberBalance {
  readonly memberId: string;
  readonly paidCents: Cents;
  readonly owedCents: Cents;
  readonly netCents: Cents;
}

export interface Transfer {
  readonly from: string;
  readonly to: string;
  readonly amountCents: Cents;
}

export class DomainError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'DomainError';
    this.code = code;
  }
}
