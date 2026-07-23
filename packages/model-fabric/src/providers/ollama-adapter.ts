/**
 * Ollama provider adapter
 * Supports local LLM models via Ollama for cost-sensitive deployments
 */

import type {
  ProviderAdapter,
  CompletionRequest,
  CompletionResponse,
  StreamingCompletionResponse,
} from './types.js';

export class OllamaAdapter implements ProviderAdapter {
  readonly provider = 'ollama' as const;
  private baseUrl: string;
  private maxRetries: number = 2;
  private timeoutMs: number = 60000; // Longer timeout for local models

  constructor(baseUrl: string = 'http://localhost:11434', options?: { maxRetries?: number; timeoutMs?: number }) {
    this.baseUrl = baseUrl.replace(/\/$/, ''); // Remove trailing slash
    if (options?.maxRetries) this.maxRetries = options.maxRetries;
    if (options?.timeoutMs) this.timeoutMs = options.timeoutMs;
  }

  /**
   * Complete a request using Ollama API
   */
  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.baseUrl}/api/chat`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: request.model,
            messages: request.systemPrompt
              ? [{ role: 'system', content: request.systemPrompt }, ...request.messages]
              : request.messages,
            temperature: request.temperature ?? 0.7,
            top_p: request.topP ?? 1,
            stream: false,
          }),
          signal: AbortSignal.timeout(this.timeoutMs),
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: response.statusText }));
          throw new Error(`Ollama API error: ${error.message}`);
        }

        const data = await response.json();

        // Ollama doesn't provide token counts, so we estimate
        const content = data.message?.content || '';
        const estimatedInputTokens = this.estimateTokens(
          request.messages.map((m) => m.content).join(' ') + (request.systemPrompt || '')
        );
        const estimatedOutputTokens = this.estimateTokens(content);

        return {
          id: data.id || `ollama-${Date.now()}`,
          model: request.model,
          content,
          stopReason: 'end_turn',
          usage: {
            inputTokens: estimatedInputTokens,
            outputTokens: estimatedOutputTokens,
          },
          cost: {
            inputCostUsd: 0,
            outputCostUsd: 0,
            totalCostUsd: 0,
          },
        };
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < this.maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 2000));
        }
      }
    }

    throw lastError || new Error('Ollama request failed');
  }

  /**
   * Stream completion responses
   */
  async *stream(request: CompletionRequest): AsyncIterable<StreamingCompletionResponse> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.systemPrompt
          ? [{ role: 'system', content: request.systemPrompt }, ...request.messages]
          : request.messages,
        temperature: request.temperature ?? 0.7,
        top_p: request.topP ?? 1,
        stream: true,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      yield {
        type: 'error',
        error: `Ollama API error: ${error.message}`,
      };
      return;
    }

    const reader = response.body?.getReader();
    if (!reader) {
      yield { type: 'error', error: 'No response body' };
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines[lines.length - 1] ?? '';

        for (let i = 0; i < lines.length - 1; i++) {
          const line = (lines[i] ?? '').trim();
          if (!line) continue;

          try {
            const data = JSON.parse(line);
            if (data.message && typeof data.message.content === 'string') {
              yield { type: 'text', delta: data.message.content };
            }
          } catch {
            // Skip parse errors
          }
        }
      }

      yield { type: 'done', stopReason: 'end_turn' };
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * List available models
   */
  async listModels() {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        return this.getDefaultModels();
      }

      const data = await response.json();
      return (data.models || []).map((m: { name: string; size: number }) => ({
        id: m.name,
        name: m.name,
        contextWindow: 4096, // Default assumption
        costPer1mInputTokens: 0,
        costPer1mOutputTokens: 0,
      }));
    } catch {
      return this.getDefaultModels();
    }
  }

  /**
   * Check provider health
   */
  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private getDefaultModels() {
    return [
      {
        id: 'llama2',
        name: 'Llama 2',
        contextWindow: 4096,
        costPer1mInputTokens: 0,
        costPer1mOutputTokens: 0,
      },
      {
        id: 'mistral',
        name: 'Mistral',
        contextWindow: 8192,
        costPer1mInputTokens: 0,
        costPer1mOutputTokens: 0,
      },
      {
        id: 'neural-chat',
        name: 'Neural Chat',
        contextWindow: 4096,
        costPer1mInputTokens: 0,
        costPer1mOutputTokens: 0,
      },
    ];
  }

  private estimateTokens(text: string): number {
    // Rough estimate: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }
}
