import type { Group } from '../domain/types';

export const DEMO_TRIP_PRESET: Group = {
  id: 'preset_sochi_trip',
  name: 'Поездка в Сочи',
  currency: 'RUB',
  createdAt: '2026-11-20T09:00:00.000Z',
  members: [
    { id: 'u_denis', name: 'Денис' },
    { id: 'u_partner', name: 'Алина' },
    { id: 'u_ivan', name: 'Иван' },
  ],
  expenses: [
    {
      id: 'exp_hotel',
      title: 'Апартаменты (3 ночи)',
      amountCents: 1800000,
      paidBy: 'u_denis',
      createdAt: '2026-11-20T14:00:00.000Z',
      split: {
        mode: 'equal',
        participantIds: ['u_denis', 'u_partner', 'u_ivan'],
      },
    },
    {
      id: 'exp_taxi',
      title: 'Трансфер из аэропорта',
      amountCents: 240000,
      paidBy: 'u_partner',
      createdAt: '2026-11-20T16:30:00.000Z',
      split: {
        mode: 'equal',
        participantIds: ['u_denis', 'u_partner', 'u_ivan'],
      },
    },
    {
      id: 'exp_dinner',
      title: 'Ужин в кафе',
      amountCents: 450000,
      paidBy: 'u_ivan',
      createdAt: '2026-11-21T20:15:00.000Z',
      split: {
        mode: 'shares',
        entries: [
          { memberId: 'u_denis', shares: 2 },
          { memberId: 'u_partner', shares: 1 },
          { memberId: 'u_ivan', shares: 1 },
        ],
      },
    },
  ],
};
