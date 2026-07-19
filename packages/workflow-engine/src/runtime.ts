import type { WorkflowDefinition, WorkflowStep } from '@moguls/shared-types';
import { topologicalSort } from './dag.js';

export type StepExecutor = (step: WorkflowStep, context: Record<string, unknown>) => Promise<unknown>;

export async function executeWorkflow(
  definition: WorkflowDefinition,
  executor: StepExecutor,
  context: Record<string, unknown> = {},
) {
  const results: Record<string, unknown> = {};
  for (const step of topologicalSort(definition)) {
    results[step.id] = await executor(step, { ...context, results });
  }
  return results;
}
