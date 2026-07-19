import { describe, expect, it } from 'vitest';
import { getConnector } from './index.js';
describe('catalog', () =>
  it('contains GitHub', () => expect(getConnector('github').supportsWebhooks).toBe(true)));
