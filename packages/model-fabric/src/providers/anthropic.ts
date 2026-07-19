import type { ModelRequest, ModelResponse } from '@moguls/shared-types';
import type { ModelProvider, ProviderHealth } from '../types.js';
import { requestJson } from '../http.js';

type AnthropicResponse = {
  content?: Array<{ type: string; text?: string }>;
  usage?: { input_tokens?: number; output_tokens?: number };
};

export class AnthropicProvider implements ModelProvider {
  readonly id = 'anthropic';
  readonly supportsRegulatedData = false;
  readonly models: string[];

  constructor(
    private readonly apiKey = process.env.ANTHROPIC_API_KEY ?? '',
    private readonly baseUrl = process.env.ANTHROPIC_BASE_URL ?? 'https://api.anthropic.com',
    models = [process.env.ANTHROPIC_DEFAULT_MODEL ?? 'claude-opus-4-6'],
  ) {
    this.models = models;
  }

  async generate(request: ModelRequest, model: string): Promise<ModelResponse> {
    if (!this.apiKey) throw new Error('ANTHROPIC_API_KEY is not configured.');
    const started = Date.now();
    const system = request.messages
      .filter((message) => message.role === 'system')
      .map((message) => message.content)
      .join('\n');
    const messages = request.messages
      .filter((message) => message.role !== 'system')
      .map((message) => ({ role: message.role, content: message.content }));
    const payload = await requestJson<AnthropicResponse>(
      `${this.baseUrl}/v1/messages`,
      {
        method: 'POST',
        headers: {
          'x-api-key': this.apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model,
          max_tokens: request.maxOutputTokens,
          system: system || undefined,
          messages,
        }),
      },
      request.maxLatencyMs,
    );
    const outputText = Array.isArray(payload.content)
      ? payload.content
          .filter((block) => block.type === 'text')
          .map((block) => block.text ?? '')
          .join('')
      : '';
    return {
      provider: this.id,
      model,
      outputText,
      inputTokens: payload.usage?.input_tokens ?? null,
      outputTokens: payload.usage?.output_tokens ?? null,
      latencyMs: Date.now() - started,
      estimatedCostUsd: 0,
      raw: payload,
    };
  }

  async healthCheck(): Promise<ProviderHealth> {
    return {
      healthy: Boolean(this.apiKey),
      checkedAt: new Date().toISOString(),
      message: this.apiKey ? 'configured' : 'missing API key',
    };
  }
}
