import { formatCents, parseCents } from '../../domain/money';
import { calculateMemberBalances, simplifyDebts } from '../../domain/settlement';
import type { Group, SplitMode, SplitRule } from '../../domain/types';
import { navigateTo } from '../../router/hashRouter';
import type { AppStore } from '../../store/appStore';
import { clearElement, el, showToast } from '../dom';

export function renderGroupDetailPage(store: AppStore, groupId: string): HTMLElement {
  const group = store.getGroupById(groupId);
  if (!group) {
    return el('div', {
      className: 'card stack',
      children: [
        el('h2', { text: 'Группа не найдена' }),
        el('p', { className: 'muted', text: 'Возможно, она была удалена или ссылка устарела.' }),
        el('div', {
          children: [
            el('button', {
              type: 'button',
              className: 'btn btn-primary',
              text: 'Назад к группам',
              onClick: () => {
                navigateTo('/groups');
              },
            }),
          ],
        }),
      ],
    });
  }

  const memberNameById = new Map(group.members.map((m) => [m.id, m.name]));
  const totalSpent = group.expenses.reduce((sum, e) => sum + e.amountCents, 0);

  const header = el('section', {
    className: 'card row-between',
    children: [
      el('div', {
        children: [
          el('h1', { text: group.name }),
          el('div', {
            className: 'muted',
            text: `Участников: ${String(group.members.length)} · Всего потрачено: ${formatCents(totalSpent, group.currency)}`,
          }),
        ],
      }),
      el('button', {
        type: 'button',
        className: 'btn btn-sm',
        text: '← Все группы',
        onClick: () => {
          navigateTo('/groups');
        },
      }),
    ],
  });

  const addMemberForm = buildAddMemberForm(store, group);
  const addExpenseForm = buildAddExpenseForm(store, group);
  const settlementSection = buildSettlementSection(group, memberNameById);
  const expensesSection = buildExpensesSection(store, group, memberNameById);

  return el('div', {
    className: 'stack',
    children: [header, addExpenseForm, settlementSection, expensesSection, addMemberForm],
  });
}

function buildAddMemberForm(store: AppStore, group: Group): HTMLElement {
  const input = el('input', {
    className: 'input',
    attrs: { placeholder: 'Имя нового участника', required: 'true' },
  });

  return el('form', {
    className: 'card row',
    onSubmit: (event) => {
      event.preventDefault();
      try {
        store.addMember(group.id, input.value);
        showToast('Участник добавлен');
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Ошибка добавления', 'error');
      }
    },
    children: [
      el('div', { className: 'field', children: [input] }),
      el('button', { type: 'submit', className: 'btn', text: 'Добавить участника' }),
    ],
  });
}

function buildAddExpenseForm(store: AppStore, group: Group): HTMLElement {
  const titleInput = el('input', {
    className: 'input',
    attrs: { placeholder: 'Например: Обед в центре', required: 'true' },
  });
  const amountInput = el('input', {
    className: 'input',
    attrs: { placeholder: '1500.00', required: 'true' },
  });
  const payerSelect = el('select', {
    className: 'select',
    children: group.members.map((m) =>
      el('option', { text: m.name, attrs: { value: m.id } }),
    ),
  });
  const modeSelect = el('select', {
    className: 'select',
    children: [
      el('option', { text: 'Поровну (equal)', attrs: { value: 'equal' } }),
      el('option', { text: 'Точные суммы (exact)', attrs: { value: 'exact' } }),
      el('option', { text: 'Долями / коэффициенты (shares)', attrs: { value: 'shares' } }),
    ],
  });

  const splitInputsContainer = el('div', { className: 'stack' });
  const splitValueInputs = new Map<string, HTMLInputElement>();
  const equalCheckboxes = new Map<string, HTMLInputElement>();

  const renderSplitInputs = (mode: SplitMode): void => {
    clearElement(splitInputsContainer);
    splitValueInputs.clear();
    equalCheckboxes.clear();

    for (const member of group.members) {
      if (mode === 'equal') {
        const checkbox = el('input', { attrs: { type: 'checkbox', checked: 'true' } });
        equalCheckboxes.set(member.id, checkbox);
        splitInputsContainer.append(
          el('label', {
            className: 'row',
            children: [checkbox, el('span', { text: member.name })],
          }),
        );
      } else {
        const input = el('input', {
          className: 'input',
          attrs: {
            placeholder: mode === 'exact' ? '0.00' : '1',
            value: mode === 'shares' ? '1' : '',
          },
        });
        splitValueInputs.set(member.id, input);
        splitInputsContainer.append(
          el('div', {
            className: 'row-between',
            children: [
              el('span', { text: member.name }),
              el('div', { attrs: { style: 'width: 140px' }, children: [input] }),
            ],
          }),
        );
      }
    }
  };

  renderSplitInputs('equal');
  modeSelect.addEventListener('change', () => {
    renderSplitInputs(modeSelect.value as SplitMode);
  });

  return el('form', {
    className: 'card stack',
    onSubmit: (event) => {
      event.preventDefault();
      try {
        const amountCents = parseCents(amountInput.value);
        const mode = modeSelect.value as SplitMode;
        let split: SplitRule;

        if (mode === 'equal') {
          const participantIds = [...equalCheckboxes.entries()]
            .filter(([, cb]) => cb.checked)
            .map(([id]) => id);
          split = { mode: 'equal', participantIds };
        } else if (mode === 'exact') {
          const entries = [...splitValueInputs.entries()].map(([memberId, inp]) => ({
            memberId,
            amountCents: inp.value.trim() ? parseCents(inp.value) : 0,
          }));
          split = { mode: 'exact', entries };
        } else {
          const entries = [...splitValueInputs.entries()].map(([memberId, inp]) => ({
            memberId,
            shares: Number(inp.value.trim() || '0'),
          }));
          split = { mode: 'shares', entries };
        }

        store.addExpense(group.id, {
          title: titleInput.value,
          amountCents,
          paidBy: payerSelect.value,
          split,
        });
        showToast('Расход добавлен');
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Ошибка в расходе', 'error');
      }
    },
    children: [
      el('h2', { text: 'Добавить расход' }),
      el('div', {
        className: 'grid-2',
        children: [
          el('label', {
            className: 'field',
            children: [el('span', { className: 'field-label', text: 'Описание' }), titleInput],
          }),
          el('label', {
            className: 'field',
            children: [
              el('span', { className: 'field-label', text: `Сумма (${group.currency})` }),
              amountInput,
            ],
          }),
          el('label', {
            className: 'field',
            children: [el('span', { className: 'field-label', text: 'Кто оплатил' }), payerSelect],
          }),
          el('label', {
            className: 'field',
            children: [el('span', { className: 'field-label', text: 'Режим деления' }), modeSelect],
          }),
        ],
      }),
      el('div', {
        className: 'stack',
        children: [
          el('span', { className: 'field-label', text: 'Распределение по участникам' }),
          splitInputsContainer,
        ],
      }),
      el('div', {
        children: [
          el('button', { type: 'submit', className: 'btn btn-primary', text: 'Сохранить расход' }),
        ],
      }),
    ],
  });
}

function buildSettlementSection(group: Group, memberNameById: ReadonlyMap<string, string>): HTMLElement {
  const balances = calculateMemberBalances(group.members, group.expenses);
  const transfers = simplifyDebts(group.members, group.expenses);

  const balanceItems = balances.map((b) => {
    const name = memberNameById.get(b.memberId) ?? b.memberId;
    const badgeClass =
      b.netCents > 0 ? 'badge badge-positive' : b.netCents < 0 ? 'badge badge-negative' : 'badge';
    const prefix = b.netCents > 0 ? '+' : '';
    return el('div', {
      className: 'row-between',
      children: [
        el('span', { text: name }),
        el('span', {
          className: `${badgeClass} mono`,
          text: `${prefix}${formatCents(b.netCents, group.currency)}`,
        }),
      ],
    });
  });

  const transferItems =
    transfers.length === 0
      ? [el('div', { className: 'muted', text: 'Все расчёты сведены — долгов нет.' })]
      : transfers.map((t) => {
          const fromName = memberNameById.get(t.from) ?? t.from;
          const toName = memberNameById.get(t.to) ?? t.to;
          return el('div', {
            className: 'row-between',
            children: [
              el('span', { text: `${fromName} → ${toName}` }),
              el('strong', { className: 'mono', text: formatCents(t.amountCents, group.currency) }),
            ],
          });
        });

  return el('section', {
    className: 'grid-2',
    children: [
      el('div', {
        className: 'card stack',
        children: [el('h3', { text: 'Балансы участников' }), ...balanceItems],
      }),
      el('div', {
        className: 'card stack',
        children: [el('h3', { text: 'Оптимальные переводы' }), ...transferItems],
      }),
    ],
  });
}

function buildExpensesSection(
  store: AppStore,
  group: Group,
  memberNameById: ReadonlyMap<string, string>,
): HTMLElement {
  const items =
    group.expenses.length === 0
      ? [el('div', { className: 'empty-state', text: 'Расходов пока нет.' })]
      : group.expenses.map((expense) => {
          const payer = memberNameById.get(expense.paidBy) ?? expense.paidBy;
          return el('div', {
            className: 'row-between',
            children: [
              el('div', {
                children: [
                  el('strong', { text: expense.title }),
                  el('div', {
                    className: 'muted',
                    text: `Оплатил: ${payer} · Режим: ${expense.split.mode}`,
                  }),
                ],
              }),
              el('div', {
                className: 'row',
                children: [
                  el('span', {
                    className: 'mono',
                    text: formatCents(expense.amountCents, group.currency),
                  }),
                  el('button', {
                    type: 'button',
                    className: 'btn btn-danger btn-sm',
                    text: 'Удалить',
                    onClick: () => {
                      store.deleteExpense(group.id, expense.id);
                      showToast('Расход удалён');
                    },
                  }),
                ],
              }),
            ],
          });
        });

  return el('section', {
    className: 'card stack',
    children: [el('h3', { text: 'История расходов' }), ...items],
  });
}
