import { describe, expect, it } from 'vitest';
import { selectMoguls } from './index.js';
describe('selectMoguls', () => {
  it('routes product revenue missions to relevant Moguls', () => {
    const x = selectMoguls('Build and monetize the product');
    expect(x).toEqual(expect.arrayContaining(['musa', 'sankore', 'niani', 'gbara']));
  });
});
