/**
 * Provider router with fallback chain support
 * Routes requests to primary provider, falls back on failure
 */

import type { ProviderAdapter, CompletionRequest, CompletionResponse, StreamingCompletionResponse, ModelProvider } from './types.js';

export class ProviderRouter {
  private adapters: Map<ModelProvider, ProviderAdapter>;
  private logger: ((message: string, level: 'info' | 'warn' | 'error') => void) | null = null;

  constructor(adapters: Map<ModelProvider, ProviderAdapter>, logger?: (message: string, level: 'info' | 'warn' | 'error') => void) {
    this.adapters = adapters;
    this.logger = logger || null;
  }

  private log(message: string, level: 'info' | 'warn' | 'error' = 'info') {
    if (this.logger) {
      this.logger(`[ProviderRouter] ${message}`, level);
    }
  }

  /**
   * Get provider adapter
   */
  getProvider(provider: ModelProvider): ProviderAdapter {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Provider '${provider}' not configured`);
    }
    return adapter;
  }

  /**
   * Execute with fallback chain - tries each provider in order until one succeeds
   */
  async executeWithFallback(
    primaryProvider: ModelProvider,
    fallbackProviders: ModelProvider[],
    request: CompletionRequest
  ): Promise<CompletionResponse> {
    const providers = [primaryProvider, ...fallbackProviders];
    const errors: Array<{ provider: ModelProvider; error: Error }> = [];

    for (const provider of providers) {
      try {
        this.log(`Attempting ${provider}...`);
        const adapter = this.getProvider(provider);
        const response = await adapter.complete(request);
        this.log(`Success with ${provider}`);
        return response;
      } catch (error) {
        const err = error instanceof Error ? error : new Error(String(error));
        this.log(`${provider} failed: ${err.message}`, 'warn');
        errors.push({ provider, error: err });
      }
    }

    // All providers failed
    const summary = errors.map((e) => `${e.provider}: ${e.error.message}`).join('; ');
    throw new Error(`All providers failed: ${summary}`);
  }

  /**
   * Stream with fallback chain
   */
  async *streamWithFallback(
    primaryProvider: ModelProvider,
    fallbackProviders: ModelProvider[],
    request: CompletionRequest
  ): AsyncIterable<StreamingCompletionResponse> {
    const providers = [primaryProvider, ...fallbackProviders];
    let lastError: Error | null = null;

    for (const provider of providers) {
      try {
        this.log(`Attempting stream with ${provider}...`);
        const adapter = this.getProvider(provider);

        for await (const chunk of adapter.stream(request)) {
          if (chunk.type === 'error' && lastError === null) {
            lastError = new Error(chunk.error);
            break;
          }
          yield chunk;
        }

        if (lastError === null) {
          this.log(`Stream success with ${provider}`);
          return;
        }
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        this.log(`${provider} stream failed: ${lastError.message}`, 'warn');
      }
    }

    if (lastError) {
      yield { type: 'error', error: lastError.message };
    }
  }

  /**
   * Get cheapest provider for a request
   */
  async getCheapestProvider(
    providers: ModelProvider[],
    model: string,
    estimatedInputTokens: number,
    estimatedOutputTokens: number
  ): Promise<ModelProvider | null> {
    const costs: Array<{ provider: ModelProvider; cost: number }> = [];

    for (const provider of providers) {
      try {
        const adapter = this.getProvider(provider);
        const models = await adapter.listModels();
        const modelInfo = models.find((m: { id: string }) => m.id === model);

        if (modelInfo) {
          const cost =
            (modelInfo.costPer1mInputTokens / 1_000_000) * estimatedInputTokens +
            (modelInfo.costPer1mOutputTokens / 1_000_000) * estimatedOutputTokens;
          costs.push({ provider, cost });
        }
      } catch (error) {
        this.log(`Failed to get pricing for ${provider}`, 'warn');
      }
    }

    if (costs.length === 0) return null;

    // Return provider with lowest cost
    const cheapest = costs.reduce((min, current) => (current.cost < min.cost ? current : min));
    this.log(`Selected ${cheapest.provider} as cheapest (cost: $${cheapest.cost.toFixed(6)})`);
    return cheapest.provider;
  }

  /**
   * Execute with cost optimization - tries to use cheapest provider first
   */
  async executeOptimized(
    providers: ModelProvider[],
    request: CompletionRequest,
    estimatedInputTokens: number = 0,
    estimatedOutputTokens: number = 0
  ): Promise<CompletionResponse> {
    if (providers.length === 0) {
      throw new Error('No providers specified');
    }

    const cheapest = await this.getCheapestProvider(providers, request.model, estimatedInputTokens, estimatedOutputTokens);

    if (cheapest) {
      const remaining = providers.filter((p) => p !== cheapest);
      return this.executeWithFallback(cheapest, remaining, request);
    }

    // Fall back to first provider (guaranteed to exist due to earlier check)
    const firstProvider = providers[0] as ModelProvider;
    return this.executeWithFallback(firstProvider, providers.slice(1), request);
  }
}
