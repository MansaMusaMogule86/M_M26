import { describe, expect, it } from 'vitest';
import { topologicalSort } from './dag.js';

describe('topologicalSort', () => {
  it('orders dependencies before dependents', () => {
    const result = topologicalSort({
      name: 'test',
      version: 1,
      ownerMogul: 'dendi',
      trigger: {},
      steps: [
        { id: 'b', type: 'agent_task', name: 'B', dependsOn: ['a'], config: {} },
        { id: 'a', type: 'agent_task', name: 'A', dependsOn: [], config: {} },
      ],
    });
    expect(result.map((step) => step.id)).toEqual(['a', 'b']);
  });
});
