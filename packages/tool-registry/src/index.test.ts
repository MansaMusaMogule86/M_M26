import { describe, expect, it } from 'vitest';
import { mayUse, toolManifestSchema } from './index.js';
describe('tools', () =>
  it('checks all permissions', () => {
    const t = toolManifestSchema.parse({
      key: 'github',
      name: 'GitHub',
      transport: 'mcp_http',
      description: 'Git',
      riskLevel: 'medium',
      permissions: ['repo.read'],
    });
    expect(mayUse(t, new Set(['repo.read']))).toBe(true);
  }));
