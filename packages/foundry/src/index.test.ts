import { describe, expect, it } from 'vitest';
import { canPublish, foundryManifestSchema } from './index.js';
describe('foundry', () =>
  it('requires both reviews', () => {
    const x = foundryManifestSchema.parse({
      key: 'crm-core',
      name: 'CRM Core',
      version: '1.0.0',
      assetType: 'module',
      description: 'Reusable CRM',
    });
    expect(canPublish(x)).toBe(false);
  }));
