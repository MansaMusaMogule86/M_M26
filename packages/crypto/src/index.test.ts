import { describe, expect, it } from 'vitest';
import { decryptEnvelope, encryptEnvelope } from './index.js';
describe('envelope', () =>
  it('round trips', () => {
    const key = Buffer.alloc(32, 1);
    expect(decryptEnvelope(encryptEnvelope('secret', key), key)).toBe('secret');
  }));
