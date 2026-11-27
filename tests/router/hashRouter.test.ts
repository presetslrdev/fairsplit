import { describe, expect, it } from 'vitest';
import { parseHashRoute } from '../../src/router/hashRouter';

describe('hashRouter', () => {
  it('defaults to about page for empty, root, or unknown hashes', () => {
    expect(parseHashRoute('')).toEqual({ name: 'about' });
    expect(parseHashRoute('#/')).toEqual({ name: 'about' });
    expect(parseHashRoute('#/about')).toEqual({ name: 'about' });
    expect(parseHashRoute('#/unknown')).toEqual({ name: 'about' });
  });

  it('matches groups list and encoded group id routes', () => {
    expect(parseHashRoute('#/groups')).toEqual({ name: 'groups' });
    expect(parseHashRoute('#/groups/preset_sochi_trip')).toEqual({
      name: 'group',
      groupId: 'preset_sochi_trip',
    });
    expect(parseHashRoute('#/groups/trip%202026')).toEqual({
      name: 'group',
      groupId: 'trip 2026',
    });
  });
});
