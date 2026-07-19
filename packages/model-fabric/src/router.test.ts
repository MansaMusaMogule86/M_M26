import { describe, expect, it } from 'vitest';
import type { ModelProvider } from './types.js';
import { ModelRouter } from './router.js';

const provider: ModelProvider = {
  id: 'test',
  supportsRegulatedData: true,
  models: ['test-model'],
  healthCheck: async () => ({ healthy: true, checkedAt: new Date().toISOString() }),
  generate: async () => ({
    provider: 'test',
    model: 'test-model',
    outputText: 'ok',
    inputTokens: 1,
    outputTokens: 1,
    latencyMs: 1,
    estimatedCostUsd: 0,
  }),
};

describe('ModelRouter', () => {
  it('executes a matching route', async () => {
    const router = new ModelRouter(
      [provider],
      [
        {
          id: 'all',
          taskTypes: ['*'],
          quality: ['balanced'],
          dataClassifications: ['internal'],
          providers: ['test'],
          models: ['test-model'],
        },
      ],
    );
    const result = await router.execute({
      organizationId: '00000000-0000-0000-0000-000000000001',
      companyId: '00000000-0000-0000-0000-000000000101',
      agentId: 'test',
      taskType: 'classification',
      messages: [{ role: 'user', content: 'hello' }],
      dataClassification: 'internal',
      quality: 'balanced',
      maxCostUsd: 1,
      maxLatencyMs: 1000,
      maxOutputTokens: 100,
      toolsRequired: [],
      metadata: {},
    });
    expect(result.outputText).toBe('ok');
  });
});
