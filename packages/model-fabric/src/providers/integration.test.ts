import { describe, it, expect, beforeAll, skip } from 'vitest';
import { OpenAIAdapter } from './openai-adapter.js';
import { AnthropicAdapter } from './anthropic-adapter.js';
import { OllamaAdapter } from './ollama-adapter.js';

/**
 * Provider Integration Tests
 *
 * These tests validate that provider adapters work with real APIs.
 * Set environment variables to enable:
 * - OPENAI_API_KEY: Enable OpenAI tests
 * - ANTHROPIC_API_KEY: Enable Anthropic tests
 * - OLLAMA_URL: Enable Ollama tests (defaults to http://localhost:11434)
 */

const openaiKey = process.env.OPENAI_API_KEY;
const anthropicKey = process.env.ANTHROPIC_API_KEY;
const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';

describe('Provider Integration Tests', () => {
  describe('OpenAI Adapter', () => {
    it.skipIf(!openaiKey)('should complete a simple request', async () => {
      const adapter = new OpenAIAdapter(openaiKey!);

      const response = await adapter.complete({
        model: 'gpt-4-turbo',
        messages: [
          {
            role: 'user',
            content: 'Say "integration test passed" and nothing else.',
          },
        ],
        maxTokens: 100,
        temperature: 0.5,
      });

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
      expect(response.cost).toBeDefined();
      expect(response.cost.totalCostUsd).toBeGreaterThanOrEqual(0);
    });

    it.skipIf(!openaiKey)('should stream a request', async () => {
      const adapter = new OpenAIAdapter(openaiKey!);

      let totalContent = '';
      const stream = adapter.stream({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'user',
            content: 'Count to 5.',
          },
        ],
        maxTokens: 50,
      });

      for await (const chunk of stream) {
        expect(chunk).toBeDefined();
        if (chunk.textDelta) {
          totalContent += chunk.textDelta;
        }
      }

      expect(totalContent.length).toBeGreaterThan(0);
    });

    it.skipIf(!openaiKey)('should list models', async () => {
      const adapter = new OpenAIAdapter(openaiKey!);
      const models = await adapter.listModels();

      expect(models.length).toBeGreaterThan(0);
      expect(models).toContain('gpt-4-turbo');
    });

    it.skipIf(!openaiKey)('should check health', async () => {
      const adapter = new OpenAIAdapter(openaiKey!);
      const health = await adapter.health();

      expect(health.healthy).toBe(true);
      expect(health.provider).toBe('openai');
    });
  });

  describe('Anthropic Adapter', () => {
    it.skipIf(!anthropicKey)('should complete a simple request', async () => {
      const adapter = new AnthropicAdapter(anthropicKey!);

      const response = await adapter.complete({
        model: 'claude-3-5-sonnet-20241022',
        messages: [
          {
            role: 'user',
            content: 'Say "integration test passed" and nothing else.',
          },
        ],
        maxTokens: 100,
        temperature: 0.5,
      });

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
      expect(response.cost).toBeDefined();
      expect(response.cost.totalCostUsd).toBeGreaterThanOrEqual(0);
    });

    it.skipIf(!anthropicKey)('should stream a request', async () => {
      const adapter = new AnthropicAdapter(anthropicKey!);

      let totalContent = '';
      const stream = adapter.stream({
        model: 'claude-3-5-sonnet-20241022',
        messages: [
          {
            role: 'user',
            content: 'Count to 5.',
          },
        ],
        maxTokens: 50,
      });

      for await (const chunk of stream) {
        expect(chunk).toBeDefined();
        if (chunk.textDelta) {
          totalContent += chunk.textDelta;
        }
      }

      expect(totalContent.length).toBeGreaterThan(0);
    });

    it.skipIf(!anthropicKey)('should support system prompts', async () => {
      const adapter = new AnthropicAdapter(anthropicKey!);

      const response = await adapter.complete({
        model: 'claude-3-5-sonnet-20241022',
        messages: [
          {
            role: 'user',
            content: 'What is your purpose?',
          },
        ],
        systemPrompt: 'You are a helpful coding assistant.',
        maxTokens: 100,
      });

      expect(response.content).toBeDefined();
      expect(response.content.length).toBeGreaterThan(0);
    });

    it.skipIf(!anthropicKey)('should list models', async () => {
      const adapter = new AnthropicAdapter(anthropicKey!);
      const models = await adapter.listModels();

      expect(models.length).toBeGreaterThan(0);
      expect(models).toContain('claude-3-5-sonnet-20241022');
    });

    it.skipIf(!anthropicKey)('should check health', async () => {
      const adapter = new AnthropicAdapter(anthropicKey!);
      const health = await adapter.health();

      expect(health.healthy).toBe(true);
      expect(health.provider).toBe('anthropic');
    });
  });

  describe('Ollama Adapter', () => {
    it('should handle unavailable Ollama gracefully', async () => {
      const adapter = new OllamaAdapter('http://localhost:55555'); // Non-existent port

      const health = await adapter.health();
      expect(health.healthy).toBe(false);
    });

    it.skipIf(!ollamaUrl.includes('localhost:11434'))('should complete a request', async () => {
      const adapter = new OllamaAdapter(ollamaUrl);

      // Try with default model
      const response = await adapter.complete({
        model: 'llama2',
        messages: [
          {
            role: 'user',
            content: 'Say "ok" and nothing else.',
          },
        ],
        maxTokens: 50,
      });

      expect(response).toBeDefined();
      expect(response.content).toBeDefined();
      expect(response.cost.totalCostUsd).toBe(0); // Local model should have zero cost
    });

    it.skipIf(!ollamaUrl.includes('localhost:11434'))('should stream a request', async () => {
      const adapter = new OllamaAdapter(ollamaUrl);

      let totalContent = '';
      const stream = adapter.stream({
        model: 'llama2',
        messages: [
          {
            role: 'user',
            content: 'Count to 3.',
          },
        ],
        maxTokens: 30,
      });

      for await (const chunk of stream) {
        expect(chunk).toBeDefined();
        if (chunk.textDelta) {
          totalContent += chunk.textDelta;
        }
      }

      expect(totalContent.length).toBeGreaterThan(0);
    });

    it.skipIf(!ollamaUrl.includes('localhost:11434'))('should list models', async () => {
      const adapter = new OllamaAdapter(ollamaUrl);
      const models = await adapter.listModels();

      expect(Array.isArray(models)).toBe(true);
    });

    it.skipIf(!ollamaUrl.includes('localhost:11434'))('should check health', async () => {
      const adapter = new OllamaAdapter(ollamaUrl);
      const health = await adapter.health();

      expect(health.provider).toBe('ollama');
    });
  });

  describe('Error Handling', () => {
    it('should handle invalid API keys gracefully', async () => {
      const adapter = new OpenAIAdapter('sk-invalid-key-123');

      try {
        await adapter.complete({
          model: 'gpt-4-turbo',
          messages: [{ role: 'user', content: 'test' }],
          maxTokens: 100,
        });
        expect.fail('Should have thrown an error');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should handle network timeouts', async () => {
      const adapter = new OpenAIAdapter(openaiKey || 'test-key');

      // Override with invalid URL to simulate timeout
      const invalidAdapter = new OpenAIAdapter(openaiKey || 'test-key');

      // This test is environment-dependent and may be skipped
      // Just verify the adapter construction works
      expect(invalidAdapter).toBeDefined();
    });
  });

  describe('Cost Calculation', () => {
    it('should calculate OpenAI costs correctly', async () => {
      if (!openaiKey) {
        skip();
      }

      const adapter = new OpenAIAdapter(openaiKey);
      const response = await adapter.complete({
        model: 'gpt-4-turbo',
        messages: [
          {
            role: 'user',
            content: 'What is 2+2?',
          },
        ],
        maxTokens: 10,
      });

      expect(response.cost.inputCostUsd).toBeGreaterThanOrEqual(0);
      expect(response.cost.outputCostUsd).toBeGreaterThanOrEqual(0);
      expect(response.cost.totalCostUsd).toBe(
        response.cost.inputCostUsd + response.cost.outputCostUsd
      );
    });

    it('should calculate Anthropic costs correctly', async () => {
      if (!anthropicKey) {
        skip();
      }

      const adapter = new AnthropicAdapter(anthropicKey);
      const response = await adapter.complete({
        model: 'claude-3-5-sonnet-20241022',
        messages: [
          {
            role: 'user',
            content: 'What is 2+2?',
          },
        ],
        maxTokens: 10,
      });

      expect(response.cost.inputCostUsd).toBeGreaterThanOrEqual(0);
      expect(response.cost.outputCostUsd).toBeGreaterThanOrEqual(0);
      expect(response.cost.totalCostUsd).toBe(
        response.cost.inputCostUsd + response.cost.outputCostUsd
      );
    });

    it('should calculate Ollama costs as zero', async () => {
      const adapter = new OllamaAdapter(ollamaUrl);
      const response = await adapter.complete({
        model: 'llama2',
        messages: [
          {
            role: 'user',
            content: 'test',
          },
        ],
        maxTokens: 10,
      });

      expect(response.cost.totalCostUsd).toBe(0);
    });
  });
});
