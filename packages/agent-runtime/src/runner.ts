import type { AgentManifest, ModelRequest, ModelResponse } from '@moguls/shared-types';

export type ModelExecutor = (request: ModelRequest) => Promise<ModelResponse>;

export async function runAgent(
  agent: AgentManifest,
  request: Omit<ModelRequest, 'agentId'>,
  executeModel: ModelExecutor,
) {
  if (request.maxCostUsd > agent.costLimitUsdPerRun) {
    throw new Error(`Agent ${agent.id} cost limit exceeded.`);
  }
  return executeModel({ ...request, agentId: agent.id });
}
