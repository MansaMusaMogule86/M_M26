import type { ModelRequest, ModelResponse } from '@moguls/shared-types';
import type { ModelProvider, ProviderHealth } from '../types.js';
import { requestJson } from '../http.js';

type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
};

export class GeminiProvider implements ModelProvider {
  readonly id = 'gemini';
  readonly supportsRegulatedData = false;
  readonly models: string[];

  constructor(
    private readonly apiKey = process.env.GEMINI_API_KEY ?? '',
    private readonly baseUrl = process.env.GEMINI_BASE_URL ?? 'https://generativelanguage.googleapis.com/v1beta',
    models = [process.env.GEMINI_DEFAULT_MODEL ?? 'gemini-3.5-flash'],
  ) {
    this.models = models;
  }

  async generate(request: ModelRequest, model: string): Promise<ModelResponse> {
    if (!this.apiKey) throw new Error('GEMINI_API_KEY is not configured.');
    const started = Date.now();
    const contents = request.messages
      .filter((message) => message.role !== 'system')
      .map((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: message.content }],
      }));
    const systemText = request.messages
      .filter((message) => message.role === 'system')
      .map((message) => message.content)
      .join('\n');
    const payload = await requestJson<GeminiResponse>(
      `${this.baseUrl}/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'x-goog-api-key': this.apiKey,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          contents,
          systemInstruction: systemText ? { parts: [{ text: systemText }] } : undefined,
          generationConfig: { maxOutputTokens: request.maxOutputTokens },
        }),
      },
      request.maxLatencyMs,
    );
    const outputText =
      payload.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('') ?? '';
    return {
      provider: this.id,
      model,
      outputText,
      inputTokens: payload.usageMetadata?.promptTokenCount ?? null,
      outputTokens: payload.usageMetadata?.candidatesTokenCount ?? null,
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
