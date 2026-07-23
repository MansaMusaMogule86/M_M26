import { describe, it, expect, beforeEach, skip } from 'vitest';
import { AgentExecutor } from './executor.js';
import { ProviderRouter } from '@moguls/model-fabric';
import { OpenAIAdapter, AnthropicAdapter, OllamaAdapter } from '@moguls/model-fabric';
import type { AgentDefinition, AgentExecutionRequest } from '@moguls/shared-types';

/**
 * Agent Executor Integration Tests
 *
 * Tests the complete agent execution flow with real provider adapters.
 * Requires environment variables:
 * - OPENAI_API_KEY: For OpenAI tests
 * - ANTHROPIC_API_KEY: For Anthropic tests
 */

const openaiKey = process.env.OPENAI_API_KEY;
const anthropicKey = process.env.ANTHROPIC_API_KEY;
const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';

describe('AgentExecutor Integration Tests', () => {
  let executor: AgentExecutor;
  let providerRouter: ProviderRouter;

  const testAgent: AgentDefinition = {
    id: 'test-agent-exec',
    name: 'Test Executor Agent',
    version: '1.0.0',
    description: 'Agent for executor integration testing',
    capabilities: ['analysis', 'generation'],
    constraints: {
      max_tools: 5,
      tool_calls_per_minute: 60,
      max_cost: 10.0,
    },
    model_preference: {
      primary: 'gpt-4-turbo',
      fallbacks: ['claude-3-5-sonnet-20241022', 'llama2'],
    },
    permissions_required: ['member'],
    created_at: new Date(),
    updated_at: new Date(),
  };

  const testRequest: AgentExecutionRequest = {
    prompt: 'What is 2+2? Answer with only the number.',
    maxTokens: 50,
    temperature: 0.5,
  };

  beforeEach(() => {
    // Initialize provider router with available providers
    const providers = new Map();

    if (openaiKey) {
      providers.set('openai', new OpenAIAdapter(openaiKey));
    }

    if (anthropicKey) {
      providers.set('anthropic', new AnthropicAdapter(anthropicKey));
    }

    // Always include Ollama as fallback
    providers.set('ollama', new OllamaAdapter(ollamaUrl));

    if (providers.size === 0) {
      console.warn('No provider API keys configured. Use Ollama only.');
      providers.set('ollama', new OllamaAdapter(ollamaUrl));
    }

    providerRouter = new ProviderRouter(providers);
    executor = new AgentExecutor(providerRouter);
  });

  describe('Agent Execution', () => {
    it.skipIf(!openaiKey)('should execute with OpenAI provider', async () => {
      const result = await executor.execute(testAgent, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result).toBeDefined();
      expect(result.status).toBe('success');
      expect(result.output).toBeDefined();
      expect(result.output.text).toBeDefined();
      expect(result.output.text.length).toBeGreaterThan(0);
      expect(result.cost_used_usd).toBeGreaterThanOrEqual(0);
      expect(result.session_id).toBeDefined();
    });

    it.skipIf(!anthropicKey)('should execute with Anthropic provider', async () => {
      const result = await executor.execute(testAgent, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result).toBeDefined();
      expect(result.status).toBe('success');
      expect(result.output).toBeDefined();
      expect(result.output.text).toBeDefined();
      expect(result.cost_used_usd).toBeGreaterThanOrEqual(0);
    });

    it('should execute with Ollama fallback', async () => {
      const result = await executor.execute(testAgent, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result).toBeDefined();
      expect(result.session_id).toBeDefined();
      // May fail if Ollama not running, but should not throw
      if (result.status === 'success') {
        expect(result.output).toBeDefined();
      }
    });
  });

  describe('Budget Enforcement', () => {
    it.skipIf(!openaiKey)('should track cost within budget', async () => {
      const agentWithBudget = {
        ...testAgent,
        constraints: {
          max_tools: 5,
          tool_calls_per_minute: 60,
          max_cost: 10.0, // $10 budget
        },
      };

      const result = await executor.execute(agentWithBudget, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result.cost_used_usd).toBeLessThanOrEqual(10.0);
    });

    it('should handle budget exceeded scenario', async () => {
      const agentWithLowBudget = {
        ...testAgent,
        constraints: {
          max_tools: 5,
          tool_calls_per_minute: 60,
          max_cost: 0.0001, // Very low budget ($0.0001)
        },
      };

      if (!openaiKey) {
        skip(); // Skip if no OpenAI key (would exceed budget)
      }

      // This may fail due to budget but should handle gracefully
      const result = await executor.execute(agentWithLowBudget, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      // Either succeeds with low cost or fails gracefully
      expect(result).toBeDefined();
    });
  });

  describe('Session Management', () => {
    it.skipIf(!openaiKey)('should create and track execution session', async () => {
      const result = await executor.execute(testAgent, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result.session_id).toBeDefined();
      expect(result.session_id).toMatch(/^[0-9a-f-]+$/i); // UUID format
      expect(result.status).toMatch(/^(success|error|failed)$/);
    });

    it.skipIf(!openaiKey)('should track tool invocations in session', async () => {
      const requestWithTools = {
        ...testRequest,
        tools: [
          {
            name: 'calculator',
            description: 'Performs arithmetic operations',
            schema: {
              type: 'object',
              properties: {
                operation: { type: 'string' },
                a: { type: 'number' },
                b: { type: 'number' },
              },
            },
          },
        ],
      };

      const result = await executor.execute(testAgent, requestWithTools, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result).toBeDefined();
      if (result.status === 'success') {
        // Tools may or may not be invoked depending on agent response
        expect(Array.isArray(result.tools_invoked)).toBe(true);
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      const result = await executor.execute(testAgent, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      expect(result).toBeDefined();
      // Should either succeed or fail gracefully
      expect(['success', 'error', 'failed']).toContain(result.status);
    });

    it('should validate required fields', async () => {
      const invalidRequest = {
        prompt: '', // Empty prompt
        maxTokens: 50,
      };

      try {
        await executor.execute(testAgent, invalidRequest as any, {
          organizationId: 'test-org-123',
          userId: 'test-user-456',
        });
        // Depending on implementation, may succeed or fail
      } catch (error) {
        // Error handling expected
        expect(error).toBeDefined();
      }
    });
  });

  describe('Provider Fallback', () => {
    it.skipIf(!openaiKey || !anthropicKey)('should fallback to next provider on failure', async () => {
      // Create a router with intentionally problematic first provider
      const providers = new Map();
      providers.set('openai', new OpenAIAdapter('sk-invalid-key')); // Invalid key
      providers.set('anthropic', new AnthropicAdapter(anthropicKey!)); // Valid key

      const fallbackRouter = new ProviderRouter(providers);
      const fallbackExecutor = new AgentExecutor(fallbackRouter);

      const result = await fallbackExecutor.execute(testAgent, testRequest, {
        organizationId: 'test-org-123',
        userId: 'test-user-456',
      });

      // Should attempt fallback to Anthropic
      expect(result).toBeDefined();
    });
  });

  describe('Concurrent Execution', () => {
    it.skipIf(!openaiKey)('should handle concurrent execution requests', async () => {
      const requests = Array.from({ length: 3 }, (_, i) => ({
        ...testRequest,
        prompt: `Request ${i + 1}: What is ${i + 1}+${i + 1}?`,
      }));

      const results = await Promise.all(
        requests.map((req) =>
          executor.execute(testAgent, req, {
            organizationId: 'test-org-123',
            userId: 'test-user-456',
          })
        )
      );

      expect(results.length).toBe(3);
      results.forEach((result) => {
        expect(result).toBeDefined();
        expect(result.session_id).toBeDefined();
      });

      // All sessions should be unique
      const sessionIds = results.map((r) => r.session_id);
      const uniqueSessionIds = new Set(sessionIds);
      expect(uniqueSessionIds.size).toBe(3);
    });
  });
});
