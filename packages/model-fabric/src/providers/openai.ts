import type { ModelRequest, ModelResponse } from '@moguls/shared-types';
import type { ModelProvider, ProviderHealth } from '../types.js';
import { requestJson } from '../http.js';

export class OpenAIProvider implements ModelProvider {
  readonly id = 'openai';
  readonly supportsRegulatedData = false;
  readonly models: string[];

  constructor(
    private readonly apiKey = process.env.OPENAI_API_KEY ?? '',
    private readonly baseUrl = process.env.OPENAI_BASE_URL ?? 'https://api.openai.com/v1',
    models = [process.env.OPENAI_DEFAULT_MODEL ?? 'gpt-5.4'],
  ) {
    this.models = models;
  }

  async generate(request: ModelRequest, model: string): Promise<ModelResponse> {
    if (!this.apiKey) throw new Error('OPENAI_API_KEY is not configured.');
    const started = Date.now();
    const payload = await requestJson<any>(
      `${this.baseUrl}/responses`,
      {
        method: 'POST',
        headers: { authorization: `Bearer ${this.apiKey}`, 'content-type': 'application/json' },
        body: JSON.stringify({ model, input: request.messages, max_output_tokens: request.maxOutputTokens }),
      },
      request.maxLatencyMs,
    );
    const outputText =
      payload.output_text ??
      payload.output
        ?.flatMap((item: any) => item.content ?? [])
        .map((item: any) => item.text ?? '')
        .join('') ??
      '';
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
