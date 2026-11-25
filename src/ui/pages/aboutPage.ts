import { navigateTo } from '../../router/hashRouter';
import { el } from '../dom';

interface TeamMemberInfo {
  readonly name: string;
  readonly github: string;
  readonly role: string;
  readonly contributions: readonly string[];
}

const TEAM_MEMBERS: readonly TeamMemberInfo[] = [
  {
    name: 'Денис Есис',
    github: '@denisesis',
    role: 'Domain Logic, Architecture & Testing',
    contributions: [
      'Проектирование слоистой архитектуры и строгой TypeScript-модели (деньги в целых копейках)',
      'Реализация calculateExpenseShares (equal / exact / shares) и алгоритма simplifyDebts',
      'Версионированный localStorage-адаптер, JSON-валидация и unit-тесты на Vitest',
    ],
  },
  {
    name: 'Напарник команды',
    github: '@teammate-github',
    role: 'SPA Router, Store & UI',
    contributions: [
      'Реализация типизированного Pub/Sub Store и hash-роутера',
      'XSS-безопасный DOM-слой, дизайн-токены и адаптивная вёрстка',
      'Экран групп, форма добавления расходов и визуализация графа взаиморасчётов',
    ],
  },
];

export function renderAboutPage(): HTMLElement {
  const hero = el('section', {
    className: 'card stack',
    children: [
      el('div', {
        className: 'row-between',
        children: [
          el('h1', { text: 'FairSplit — умный учёт совместных расходов' }),
          el('span', { className: 'badge badge-positive', text: 'RS School Team Project' }),
        ],
      }),
      el('p', {
        className: 'muted',
        text: 'SPA-приложение на чистом TypeScript для групп и поездок: делите чеки поровну, точными суммами или долями, а встроенный алгоритм минимизирует количество переводов между участниками.',
      }),
      el('div', {
        className: 'row',
        children: [
          el('button', {
            type: 'button',
            className: 'btn btn-primary',
            text: 'Перейти к группам',
            onClick: () => {
              navigateTo('/groups');
            },
          }),
        ],
      }),
    ],
  });

  const featuresCard = el('section', {
    className: 'card stack',
    children: [
      el('h2', { text: 'Ключевые инженерные решения' }),
      el('ul', {
        className: 'stack',
        children: [
          el('li', {
            text: 'Целочисленная арифметика в копейках/центах с детерминированным распределением остатка.',
          }),
          el('li', {
            text: 'Изолированный доменный слой без зависимостей от браузера — готов к live coding unit-тестов.',
          }),
          el('li', {
            text: 'XSS-безопасный рендеринг через textContent и строгая валидация импортируемого JSON.',
          }),
        ],
      }),
    ],
  });

  const teamCards = TEAM_MEMBERS.map((member) =>
    el('article', {
      className: 'card stack',
      children: [
        el('div', {
          className: 'row-between',
          children: [
            el('h3', { text: member.name }),
            el('span', { className: 'badge mono', text: member.github }),
          ],
        }),
        el('div', { className: 'muted', text: member.role }),
        el('ul', {
          children: member.contributions.map((item) => el('li', { text: item })),
        }),
      ],
    }),
  );

  const teamSection = el('section', {
    className: 'stack',
    children: [
      el('h2', { text: 'Команда и вклад участников' }),
      el('div', { className: 'grid-2', children: teamCards }),
    ],
  });

  return el('div', {
    className: 'stack',
    children: [hero, featuresCard, teamSection],
  });
}
