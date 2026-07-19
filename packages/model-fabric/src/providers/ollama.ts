import type { ModelRequest, ModelResponse } from '@moguls/shared-types';
import type { ModelProvider, ProviderHealth } from '../types.js';
import { requestJson } from '../http.js';

export class OllamaProvider implements ModelProvider {
  readonly id = 'ollama';
  readonly supportsRegulatedData = true;
  readonly models: string[];

  constructor(
    private readonly baseUrl = process.env.OLLAMA_GATEWAY_URL ??
      process.env.OLLAMA_BASE_URL ??
      'http://localhost:11434',
    private readonly token = process.env.OLLAMA_GATEWAY_TOKEN ?? '',
    models = [process.env.OLLAMA_DEFAULT_MODEL ?? 'qwen3.5'],
  ) {
    this.models = models;
  }

  async generate(request: ModelRequest, model: string): Promise<ModelResponse> {
    const started = Date.now();
    const payload = await requestJson<any>(
      `${this.baseUrl}/api/chat`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          ...(this.token ? { authorization: `Bearer ${this.token}` } : {}),
        },
        body: JSON.stringify({
          model,
          messages: request.messages,
          stream: false,
          options: { num_predict: request.maxOutputTokens },
        }),
      },
      request.maxLatencyMs,
    );
    return {
      provider: this.id,
      model,
      outputText: payload.message?.content ?? '',
      inputTokens: payload.prompt_eval_count ?? null,
      outputTokens: payload.eval_count ?? null,
      latencyMs: Date.now() - started,
      estimatedCostUsd: 0,
      raw: payload,
    };
  }

  async healthCheck(): Promise<ProviderHealth> {
    const started = Date.now();
    try {
      await requestJson<any>(
        `${this.baseUrl}/api/tags`,
        { headers: this.token ? { authorization: `Bearer ${this.token}` } : {} },
        5000,
      );
      return { healthy: true, checkedAt: new Date().toISOString(), latencyMs: Date.now() - started };
    } catch (error) {
      return {
        healthy: false,
        checkedAt: new Date().toISOString(),
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }
}
