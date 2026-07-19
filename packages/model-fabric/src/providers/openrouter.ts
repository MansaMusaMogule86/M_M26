import type { ModelRequest, ModelResponse } from '@moguls/shared-types';
import type { ModelProvider, ProviderHealth } from '../types.js';
import { requestJson } from '../http.js';

export class OpenRouterProvider implements ModelProvider {
  readonly id = 'openrouter';
  readonly supportsRegulatedData = false;
  readonly models: string[];

  constructor(
    private readonly apiKey = process.env.OPENROUTER_API_KEY ?? '',
    private readonly baseUrl = process.env.OPENROUTER_BASE_URL ?? 'https://openrouter.ai/api/v1',
    models = [process.env.OPENROUTER_DEFAULT_MODEL ?? 'openai/gpt-5.4'],
  ) {
    this.models = models;
  }

  async generate(request: ModelRequest, model: string): Promise<ModelResponse> {
    if (!this.apiKey) throw new Error('OPENROUTER_API_KEY is not configured.');
    const started = Date.now();
    const payload = await requestJson<any>(
      `${this.baseUrl}/chat/completions`,
      {
        method: 'POST',
        headers: {
          authorization: `Bearer ${this.apiKey}`,
          'content-type': 'application/json',
          'http-referer': process.env.MOGULS_PUBLIC_URL ?? 'http://localhost:3000',
          'x-title': 'MOGULS OS',
        },
        body: JSON.stringify({ model, messages: request.messages, max_tokens: request.maxOutputTokens }),
      },
      request.maxLatencyMs,
    );
    return {
      provider: this.id,
      model,
      outputText: payload.choices?.[0]?.message?.content ?? '',
      inputTokens: payload.usage?.prompt_tokens ?? null,
      outputTokens: payload.usage?.completion_tokens ?? null,
      latencyMs: Date.now() - started,
      estimatedCostUsd: payload.usage?.cost ?? 0,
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
