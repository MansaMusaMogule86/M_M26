import { describe, expect, it } from 'vitest';
import { foundingMoguls } from './index.js';
describe('foundingMoguls', () => {
  it('contains eight Moguls and forty-eight teams', () => {
    expect(foundingMoguls).toHaveLength(8);
    expect(foundingMoguls.flatMap((m) => m.teams)).toHaveLength(48);
  });
});
