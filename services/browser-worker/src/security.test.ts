import { describe, expect, it } from 'vitest';
import { validatePublicUrl } from './security.js';
describe('validatePublicUrl', () => {
  it('blocks localhost', async () => {
    await expect(validatePublicUrl('http://localhost:3000')).rejects.toThrow();
  });
});
