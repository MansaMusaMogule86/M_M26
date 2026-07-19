import type { WorkflowDefinition, WorkflowStep } from '@moguls/shared-types';

export function topologicalSort(definition: WorkflowDefinition): WorkflowStep[] {
  const byId = new Map(definition.steps.map((step) => [step.id, step]));
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const result: WorkflowStep[] = [];

  function visit(id: string) {
    if (visited.has(id)) return;
    if (visiting.has(id)) throw new Error(`Workflow cycle detected at ${id}`);
    const step = byId.get(id);
    if (!step) throw new Error(`Unknown workflow dependency: ${id}`);
    visiting.add(id);
    for (const dependency of step.dependsOn) visit(dependency);
    visiting.delete(id);
    visited.add(id);
    result.push(step);
  }

  for (const step of definition.steps) visit(step.id);
  return result;
}
