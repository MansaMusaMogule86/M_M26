import type { ModelRequest, ModelResponse } from '@moguls/shared-types';

export type ProviderHealth = { healthy: boolean; checkedAt: string; latencyMs?: number; message?: string };

export interface ModelProvider {
  readonly id: string;
  readonly supportsRegulatedData: boolean;
  readonly models: string[];
  generate(request: ModelRequest, model: string): Promise<ModelResponse>;
  healthCheck(): Promise<ProviderHealth>;
}

export type RoutingRule = {
  id: string;
  taskTypes: string[];
  quality: Array<ModelRequest['quality']>;
  dataClassifications: Array<ModelRequest['dataClassification']>;
  providers: string[];
  models: string[];
  maxCostUsd?: number;
};
