/**
 * OpenAI provider adapter
 * Supports GPT-4, GPT-3.5-turbo with tool use and streaming
 */

import type {
  ProviderAdapter,
  CompletionRequest,
  CompletionResponse,
  StreamingCompletionResponse,
} from './types.js';

export class OpenAIAdapter implements ProviderAdapter {
  readonly provider = 'openai' as const;
  private apiKey: string;
  private apiUrl: string = 'https://api.openai.com/v1';
  private maxRetries: number = 3;
  private timeoutMs: number = 30000;

  constructor(apiKey: string, options?: { apiUrl?: string; maxRetries?: number; timeoutMs?: number }) {
    if (!apiKey) {
      throw new Error('OpenAI API key is required');
    }
    this.apiKey = apiKey;
    if (options?.apiUrl) this.apiUrl = options.apiUrl;
    if (options?.maxRetries) this.maxRetries = options.maxRetries;
    if (options?.timeoutMs) this.timeoutMs = options.timeoutMs;
  }

  /**
   * Complete a request using OpenAI API
   */
  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.apiUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: JSON.stringify({
            model: request.model,
            messages: request.systemPrompt
              ? [{ role: 'system', content: request.systemPrompt }, ...request.messages]
              : request.messages,
            max_tokens: request.maxTokens || 4096,
            temperature: request.temperature ?? 0.7,
            top_p: request.topP ?? 1,
            tools: request.tools
              ? request.tools.map((t) => ({
                  type: 'function',
                  function: t,
                }))
              : undefined,
            tool_choice: request.toolChoice
              ? request.toolChoice === 'auto'
                ? 'auto'
                : request.toolChoice === 'none'
                  ? 'none'
                  : { type: 'function', function: { name: request.toolChoice.name } }
              : undefined,
          }),
          signal: AbortSignal.timeout(this.timeoutMs),
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: response.statusText }));
          throw new Error(`OpenAI API error: ${error.message}`);
        }

        const data = await response.json();

        // Extract text content
        let content = '';
        const toolCalls: Array<{ id: string; name: string; input: Record<string, unknown> }> = [];

        for (const choice of data.choices || []) {
          if (choice.message?.content) {
            content += choice.message.content;
          }
          if (choice.message?.tool_calls) {
            for (const tc of choice.message.tool_calls) {
              toolCalls.push({
                id: tc.id || '',
                name: tc.function?.name || '',
                input: tc.function?.arguments ? JSON.parse(tc.function.arguments) : {},
              });
            }
          }
        }

        // Calculate costs
        const inputTokens = data.usage?.prompt_tokens || 0;
        const outputTokens = data.usage?.completion_tokens || 0;
        const inputCostUsd = this.calculateInputCost(request.model, inputTokens);
        const outputCostUsd = this.calculateOutputCost(request.model, outputTokens);
        const firstChoice = data.choices?.[0];

        const completionResponse: CompletionResponse = {
          id: data.id || `openai-${Date.now()}`,
          model: request.model,
          content,
          stopReason: this.mapStopReason(firstChoice?.finish_reason || ''),
          usage: {
            inputTokens,
            outputTokens,
          },
          cost: {
            inputCostUsd,
            outputCostUsd,
            totalCostUsd: inputCostUsd + outputCostUsd,
          },
        };

        if (toolCalls.length > 0) {
          completionResponse.toolCalls = toolCalls;
        }

        return completionResponse;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        if (attempt < this.maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 1000));
        }
      }
    }

    throw lastError || new Error('OpenAI request failed');
  }

  /**
   * Stream completion responses
   */
  async *stream(request: CompletionRequest): AsyncIterable<StreamingCompletionResponse> {
    const response = await fetch(`${this.apiUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages: request.systemPrompt
          ? [{ role: 'system', content: request.systemPrompt }, ...request.messages]
          : request.messages,
        max_tokens: request.maxTokens || 4096,
        temperature: request.temperature ?? 0.7,
        top_p: request.topP ?? 1,
        stream: true,
        tools: request.tools
          ? request.tools.map((t) => ({
              type: 'function',
              function: t,
            }))
          : undefined,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      yield {
        type: 'error',
        error: `OpenAI API error: ${error.message}`,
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
          if (!line || line === 'data: [DONE]') continue;
          if (!line.startsWith('data: ')) continue;

          try {
            const data = JSON.parse(line.substring(6));
            const delta = data.choices?.[0]?.delta;

            if (delta && typeof delta.content === 'string') {
              yield { type: 'text', delta: delta.content };
            }
            if (delta?.tool_calls && Array.isArray(delta.tool_calls)) {
              for (const tc of delta.tool_calls) {
                const id = tc.id || '';
                const name = tc.function?.name || '';
                if (id && name) {
                  yield {
                    type: 'tool_call',
                    toolCall: {
                      id,
                      name,
                      input: tc.function?.arguments ? JSON.parse(tc.function.arguments) : {},
                    },
                  };
                }
              }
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
    return [
      {
        id: 'gpt-4-turbo',
        name: 'GPT-4 Turbo',
        contextWindow: 128000,
        costPer1mInputTokens: 10.0,
        costPer1mOutputTokens: 30.0,
      },
      {
        id: 'gpt-4',
        name: 'GPT-4',
        contextWindow: 8192,
        costPer1mInputTokens: 30.0,
        costPer1mOutputTokens: 60.0,
      },
      {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        contextWindow: 4096,
        costPer1mInputTokens: 0.5,
        costPer1mOutputTokens: 1.5,
      },
    ];
  }

  /**
   * Check provider health
   */
  async health(): Promise<boolean> {
    try {
      const response = await fetch(`${this.apiUrl}/models`, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private calculateInputCost(model: string, tokens: number): number {
    const costs: Record<string, number> = {
      'gpt-4-turbo': 10.0 / 1_000_000,
      'gpt-4': 30.0 / 1_000_000,
      'gpt-3.5-turbo': 0.5 / 1_000_000,
    };
    return (costs[model] || 0) * tokens;
  }

  private calculateOutputCost(model: string, tokens: number): number {
    const costs: Record<string, number> = {
      'gpt-4-turbo': 30.0 / 1_000_000,
      'gpt-4': 60.0 / 1_000_000,
      'gpt-3.5-turbo': 1.5 / 1_000_000,
    };
    return (costs[model] || 0) * tokens;
  }

  private mapStopReason(reason: string): 'end_turn' | 'max_tokens' | 'tool_use' | 'stop_sequence' {
    if (reason === 'length') return 'max_tokens';
    if (reason === 'tool_calls') return 'tool_use';
    return 'end_turn';
  }
}
