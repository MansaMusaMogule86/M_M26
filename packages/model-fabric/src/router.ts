import type { ModelRequest, ModelResponse } from '@moguls/shared-types';
import type { ModelProvider, RoutingRule } from './types.js';

export class ModelRouter {
  private readonly providers = new Map<string, ModelProvider>();

  constructor(
    providers: ModelProvider[],
    private readonly rules: RoutingRule[],
  ) {
    for (const provider of providers) this.providers.set(provider.id, provider);
  }

  async execute(request: ModelRequest): Promise<ModelResponse> {
    const candidates = this.resolveCandidates(request);
    const failures: string[] = [];
    for (const candidate of candidates) {
      const provider = this.providers.get(candidate.provider);
      if (!provider) continue;
      if (request.dataClassification === 'regulated' && !provider.supportsRegulatedData) continue;
      try {
        const response = await provider.generate(request, candidate.model);
        if (response.estimatedCostUsd > request.maxCostUsd) {
          failures.push(`${candidate.provider}/${candidate.model}: response exceeded cost ceiling`);
          continue;
        }
        return response;
      } catch (error) {
        failures.push(
          `${candidate.provider}/${candidate.model}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
    throw new Error(`No model route succeeded. ${failures.join(' | ')}`);
  }

  resolveCandidates(request: ModelRequest) {
    if (request.preferredProvider && request.preferredModel) {
      return [{ provider: request.preferredProvider, model: request.preferredModel }];
    }
    const matching = this.rules.filter((rule) => {
      const taskMatches = rule.taskTypes.includes('*') || rule.taskTypes.includes(request.taskType);
      return (
        taskMatches &&
        rule.quality.includes(request.quality) &&
        rule.dataClassifications.includes(request.dataClassification)
      );
    });
    const candidates = matching.flatMap((rule) =>
      rule.providers.flatMap((provider, index) => ({
        provider,
        model: rule.models[index] ?? rule.models[0] ?? '',
      })),
    );
    if (candidates.length > 0) return candidates;
    return [...this.providers.values()].flatMap((provider) =>
      provider.models.map((model) => ({ provider: provider.id, model })),
    );
  }
}
