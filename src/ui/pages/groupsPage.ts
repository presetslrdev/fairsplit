import { formatCents } from '../../domain/money';
import { DEMO_TRIP_PRESET } from '../../presets/demoGroups';
import { navigateTo } from '../../router/hashRouter';
import type { AppStore } from '../../store/appStore';
import { el, showToast } from '../dom';

export function renderGroupsPage(store: AppStore): HTMLElement {
  const { groups } = store.getState();

  const nameInput = el('input', {
    className: 'input',
    attrs: { placeholder: 'Например: Поездка в Казань', required: 'true' },
  });
  const currencyInput = el('input', {
    className: 'input',
    attrs: { value: 'USD', maxlength: '6', placeholder: 'USD' },
  });
  const membersInput = el('input', {
    className: 'input',
    attrs: { placeholder: 'Через запятую: Денис, Алина, Иван', required: 'true' },
  });

  const createForm = el('form', {
    className: 'card stack',
    onSubmit: (event) => {
      event.preventDefault();
      try {
        const names = membersInput.value.split(',');
        const group = store.createGroup(nameInput.value, currencyInput.value, names);
        showToast(`Группа "${group.name}" создана`);
        navigateTo(`/groups/${encodeURIComponent(group.id)}`);
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Не удалось создать группу';
        showToast(msg, 'error');
      }
    },
    children: [
      el('div', {
        className: 'row-between',
        children: [
          el('h2', { text: 'Новая группа' }),
          el('button', {
            type: 'button',
            className: 'btn btn-sm',
            text: 'Загрузить демо-поездку',
            onClick: () => {
              const preset = store.loadPreset(DEMO_TRIP_PRESET);
              showToast('Демо-группа готова');
              navigateTo(`/groups/${encodeURIComponent(preset.id)}`);
            },
          }),
        ],
      }),
      el('div', {
        className: 'grid-2',
        children: [
          el('label', {
            className: 'field',
            children: [el('span', { className: 'field-label', text: 'Название группы' }), nameInput],
          }),
          el('label', {
            className: 'field',
            children: [el('span', { className: 'field-label', text: 'Валюта' }), currencyInput],
          }),
        ],
      }),
      el('label', {
        className: 'field',
        children: [
          el('span', { className: 'field-label', text: 'Участники (минимум 2, через запятую)' }),
          membersInput,
        ],
      }),
      el('div', {
        className: 'row',
        children: [
          el('button', { type: 'submit', className: 'btn btn-primary', text: 'Создать группу' }),
        ],
      }),
    ],
  });

  const importInput = el('input', {
    className: 'input',
    attrs: { type: 'file', accept: 'application/json' },
    onChange: () => {
      const file = importInput.files?.[0];
      if (!file) {
        return;
      }
      void file.text().then((content) => {
        try {
          store.importJson(content);
          showToast('Данные успешно импортированы');
        } catch (error) {
          const msg = error instanceof Error ? error.message : 'Некорректный JSON файл';
          showToast(msg, 'error');
        }
      });
    },
  });

  const backupCard = el('section', {
    className: 'card row-between',
    children: [
      el('div', {
        children: [
          el('strong', { text: 'Резервная копия JSON' }),
          el('div', { className: 'muted', text: 'Экспортируйте или восстановите группы с валидацией схемы.' }),
        ],
      }),
      el('div', {
        className: 'row',
        children: [
          el('button', {
            type: 'button',
            className: 'btn btn-sm',
            text: 'Экспорт JSON',
            onClick: () => {
              const json = store.exportJson();
              const blob = new Blob([json], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = 'fairsplit-backup.json';
              link.click();
              URL.revokeObjectURL(url);
              showToast('Файл fairsplit-backup.json скачан');
            },
          }),
          importInput,
        ],
      }),
    ],
  });

  const groupCards =
    groups.length === 0
      ? [
          el('div', {
            className: 'card empty-state',
            text: 'Пока нет ни одной группы. Создайте первую выше или загрузите демо-поездку.',
          }),
        ]
      : groups.map((group) => {
          const totalCents = group.expenses.reduce((sum, e) => sum + e.amountCents, 0);
          return el('article', {
            className: 'card row-between',
            children: [
              el('div', {
                className: 'stack',
                children: [
                  el('strong', { text: group.name }),
                  el('div', {
                    className: 'muted',
                    text: `Участников: ${String(group.members.length)} · Расходов: ${String(group.expenses.length)} · Сумма: ${formatCents(totalCents, group.currency)}`,
                  }),
                ],
              }),
              el('div', {
                className: 'row',
                children: [
                  el('button', {
                    type: 'button',
                    className: 'btn btn-primary btn-sm',
                    text: 'Открыть',
                    onClick: () => {
                      navigateTo(`/groups/${encodeURIComponent(group.id)}`);
                    },
                  }),
                  el('button', {
                    type: 'button',
                    className: 'btn btn-danger btn-sm',
                    text: 'Удалить',
                    onClick: () => {
                      store.deleteGroup(group.id);
                      showToast(`Группа "${group.name}" удалена`);
                    },
                  }),
                ],
              }),
            ],
          });
        });

  return el('div', {
    className: 'stack',
    children: [
      createForm,
      backupCard,
      el('h2', { text: 'Ваши группы' }),
      el('div', { className: 'stack', children: groupCards }),
    ],
  });
}
