/**
 * Anthropic provider adapter
 * Supports Claude 3.5 Sonnet with tool use and streaming
 */

import type {
  ProviderAdapter,
  CompletionRequest,
  CompletionResponse,
  StreamingCompletionResponse,
} from './types.js';

export class AnthropicAdapter implements ProviderAdapter {
  readonly provider = 'anthropic' as const;
  private apiKey: string;
  private apiUrl: string = 'https://api.anthropic.com/v1';
  private maxRetries: number = 3;
  private timeoutMs: number = 30000;

  constructor(apiKey: string, options?: { apiUrl?: string; maxRetries?: number; timeoutMs?: number }) {
    if (!apiKey) {
      throw new Error('Anthropic API key is required');
    }
    this.apiKey = apiKey;
    if (options?.apiUrl) this.apiUrl = options.apiUrl;
    if (options?.maxRetries) this.maxRetries = options.maxRetries;
    if (options?.timeoutMs) this.timeoutMs = options.timeoutMs;
  }

  /**
   * Complete a request using Anthropic API
   */
  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < this.maxRetries; attempt++) {
      try {
        const response = await fetch(`${this.apiUrl}/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: request.model,
            max_tokens: request.maxTokens || 4096,
            temperature: request.temperature ?? 0.7,
            top_p: request.topP ?? 1,
            system: request.systemPrompt,
            messages: request.messages,
            tools: request.tools
              ? request.tools.map((t) => ({
                  name: t.name,
                  description: t.description,
                  input_schema: t.input_schema,
                }))
              : undefined,
          }),
          signal: AbortSignal.timeout(this.timeoutMs),
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: response.statusText }));
          throw new Error(`Anthropic API error: ${error.message}`);
        }

        const data = await response.json();

        // Extract text content and tool calls
        let content = '';
        const toolCalls: Array<{ id: string; name: string; input: Record<string, unknown> }> = [];
        let toolUseCount = 0;

        for (const block of data.content || []) {
          if (block.type === 'text') {
            content += block.text;
          }
          if (block.type === 'tool_use') {
            toolUseCount++;
            toolCalls.push({
              id: block.id,
              name: block.name,
              input: block.input || {},
            });
          }
        }

        // Calculate costs (Claude 3.5 Sonnet pricing)
        const inputTokens = data.usage?.input_tokens || 0;
        const outputTokens = data.usage?.output_tokens || 0;
        const inputCostUsd = (3.0 / 1_000_000) * inputTokens; // $3 per 1M input tokens
        const outputCostUsd = (15.0 / 1_000_000) * outputTokens; // $15 per 1M output tokens

        const completionResponse: CompletionResponse = {
          id: data.id,
          model: request.model,
          content,
          stopReason: this.mapStopReason(data.stop_reason, toolUseCount > 0),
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

    throw lastError || new Error('Anthropic request failed');
  }

  /**
   * Stream completion responses
   */
  async *stream(request: CompletionRequest): AsyncIterable<StreamingCompletionResponse> {
    const response = await fetch(`${this.apiUrl}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: request.model,
        max_tokens: request.maxTokens || 4096,
        temperature: request.temperature ?? 0.7,
        top_p: request.topP ?? 1,
        system: request.systemPrompt,
        messages: request.messages,
        tools: request.tools
          ? request.tools.map((t) => ({
              name: t.name,
              description: t.description,
              input_schema: t.input_schema,
            }))
          : undefined,
        stream: true,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      yield {
        type: 'error',
        error: `Anthropic API error: ${error.message}`,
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
          if (!line || line.startsWith(':')) continue;
          if (!line.startsWith('data: ')) continue;

          try {
            const data = JSON.parse(line.substring(6));

            if (data.type === 'content_block_delta' && data.delta) {
              if (data.delta.type === 'text_delta' && typeof data.delta.text === 'string') {
                yield { type: 'text', delta: data.delta.text };
              }
            }
            if (data.type === 'content_block_start' && data.content_block) {
              if (data.content_block.type === 'tool_use' && typeof data.content_block.id === 'string' && typeof data.content_block.name === 'string') {
                yield {
                  type: 'tool_call',
                  toolCall: {
                    id: data.content_block.id,
                    name: data.content_block.name,
                    input: {},
                  },
                };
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
        id: 'claude-3-5-sonnet-20241022',
        name: 'Claude 3.5 Sonnet',
        contextWindow: 200000,
        costPer1mInputTokens: 3.0,
        costPer1mOutputTokens: 15.0,
      },
      {
        id: 'claude-3-opus-20250219',
        name: 'Claude 3 Opus',
        contextWindow: 200000,
        costPer1mInputTokens: 15.0,
        costPer1mOutputTokens: 75.0,
      },
      {
        id: 'claude-3-haiku-20250307',
        name: 'Claude 3 Haiku',
        contextWindow: 200000,
        costPer1mInputTokens: 0.8,
        costPer1mOutputTokens: 4.0,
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
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
        },
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  private mapStopReason(
    reason: string,
    hasToolUse: boolean
  ): 'end_turn' | 'max_tokens' | 'tool_use' | 'stop_sequence' {
    if (reason === 'max_tokens') return 'max_tokens';
    if (reason === 'tool_use' || hasToolUse) return 'tool_use';
    if (reason === 'stop_sequence') return 'stop_sequence';
    return 'end_turn';
  }
}
