import { describe, expect, it } from 'vitest';
import { runtimeEnvSchema } from './runtime.js';

describe('runtimeEnvSchema', () => {
  it('accepts the minimum production-safe fields', () => {
    const env = runtimeEnvSchema.parse({
      DATABASE_URL: 'postgresql://localhost/moguls',
      INTERNAL_SERVICE_TOKEN: 'x'.repeat(64),
      MCP_BEARER_TOKEN: 'y'.repeat(64),
    });
    expect(env.REDIS_URL).toContain('redis');
  });
});
