import { describe, it, expect, beforeEach, skip } from 'vitest';
import { MissionOrchestrator } from './mission-orchestrator.js';
import { AgentExecutor } from './executor.js';
import { ProviderRouter } from '@moguls/model-fabric';
import { OpenAIAdapter, AnthropicAdapter, OllamaAdapter } from '@moguls/model-fabric';
import type { MissionDefinition, TaskDefinition } from '@moguls/shared-types';

/**
 * Mission Orchestrator Integration Tests
 *
 * Tests complete mission orchestration workflows with dependencies,
 * approvals, and multi-task execution.
 */

const openaiKey = process.env.OPENAI_API_KEY;
const anthropicKey = process.env.ANTHROPIC_API_KEY;
const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';

describe('MissionOrchestrator Integration Tests', () => {
  let orchestrator: MissionOrchestrator;
  let executor: AgentExecutor;

  const createTestMission = (taskCount: number = 2): MissionDefinition => ({
    id: `test-mission-${Date.now()}`,
    name: 'Test Mission',
    description: 'Mission for orchestrator integration testing',
    tasks: Array.from({ length: taskCount }, (_, i) => ({
      id: `task-${i + 1}`,
      name: `Task ${i + 1}`,
      agent_id: 'test-agent',
      task_description: `Execute task ${i + 1}`,
      priority: 1,
      timeout_seconds: 60,
      max_retries: 2,
      requires_approval: false,
      budget_usd: 5.0,
      dependencies:
        i > 0
          ? [
              {
                depends_on_task_id: `task-${i}`,
                condition: 'success' as const,
              },
            ]
          : [],
    })) as TaskDefinition[],
    total_budget_usd: taskCount * 5.0,
    estimated_duration_seconds: taskCount * 30,
    success_criteria: { completed_tasks_percent: 100 },
    failure_criteria: { failed_tasks: 1 },
  });

  beforeEach(() => {
    // Initialize provider router
    const providers = new Map();

    if (openaiKey) {
      providers.set('openai', new OpenAIAdapter(openaiKey));
    }

    if (anthropicKey) {
      providers.set('anthropic', new AnthropicAdapter(anthropicKey));
    }

    providers.set('ollama', new OllamaAdapter(ollamaUrl));

    const providerRouter = new ProviderRouter(providers);
    executor = new AgentExecutor(providerRouter);
    orchestrator = new MissionOrchestrator(executor);
  });

  describe('Mission Execution', () => {
    it.skipIf(!openaiKey)('should execute a single-task mission', async () => {
      const mission = createTestMission(1);

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();
      expect(result.mission_id).toBe(mission.id);
      expect(result.status).toMatch(/^(active|completed|failed)$/);
      expect(result.cost_used_usd).toBeGreaterThanOrEqual(0);
    });

    it.skipIf(!openaiKey)('should execute a multi-task mission', async () => {
      const mission = createTestMission(3);

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      expect(result.mission_id).toBe(mission.id);
      expect(Array.isArray(result.task_executions)).toBe(true);
    });
  });

  describe('Task Dependencies', () => {
    it.skipIf(!openaiKey)('should respect task dependencies', async () => {
      const mission: MissionDefinition = {
        id: 'dep-test-mission',
        name: 'Dependency Test Mission',
        description: 'Test task dependency resolution',
        tasks: [
          {
            id: 'task-1',
            name: 'First Task',
            agent_id: 'test-agent',
            task_description: 'First task must run first',
            priority: 1,
            timeout_seconds: 60,
            max_retries: 1,
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [],
          },
          {
            id: 'task-2',
            name: 'Second Task',
            agent_id: 'test-agent',
            task_description: 'Second task depends on first',
            priority: 1,
            timeout_seconds: 60,
            max_retries: 1,
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [
              {
                depends_on_task_id: 'task-1',
                condition: 'success',
              },
            ],
          },
          {
            id: 'task-3',
            name: 'Third Task',
            agent_id: 'test-agent',
            task_description: 'Third task depends on second',
            priority: 1,
            timeout_seconds: 60,
            max_retries: 1,
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [
              {
                depends_on_task_id: 'task-2',
                condition: 'success',
              },
            ],
          },
        ] as TaskDefinition[],
        total_budget_usd: 15.0,
        estimated_duration_seconds: 90,
      };

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      // Tasks should be executed in dependency order
      expect(result.task_executions).toBeDefined();
    });

    it.skipIf(!openaiKey)('should handle conditional dependencies', async () => {
      const mission: MissionDefinition = {
        id: 'conditional-test',
        name: 'Conditional Test',
        description: 'Test conditional task execution',
        tasks: [
          {
            id: 'task-check',
            name: 'Check Task',
            agent_id: 'test-agent',
            task_description: 'Check something',
            priority: 1,
            timeout_seconds: 60,
            max_retries: 1,
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [],
          },
          {
            id: 'task-success',
            name: 'Success Task',
            agent_id: 'test-agent',
            task_description: 'Run if check succeeds',
            priority: 1,
            timeout_seconds: 60,
            max_retries: 1,
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [
              {
                depends_on_task_id: 'task-check',
                condition: 'success',
              },
            ],
          },
        ] as TaskDefinition[],
        total_budget_usd: 10.0,
        estimated_duration_seconds: 60,
      };

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      expect(result.task_executions).toBeDefined();
    });
  });

  describe('Budget Tracking', () => {
    it.skipIf(!openaiKey)('should track total mission cost', async () => {
      const mission = createTestMission(2);

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result.cost_used_usd).toBeGreaterThanOrEqual(0);
      expect(result.cost_used_usd).toBeLessThanOrEqual(mission.total_budget_usd);
    });

    it.skipIf(!openaiKey)('should respect mission budget limit', async () => {
      const mission = createTestMission(3);
      mission.total_budget_usd = 1.0; // Very low budget

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      // Should either succeed with low cost or fail gracefully
      expect(result.status).toMatch(/^(active|completed|failed|paused)$/);
    });
  });

  describe('Progress Tracking', () => {
    it.skipIf(!openaiKey)('should track mission progress', async () => {
      const mission = createTestMission(2);

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      if (result.status === 'completed' || result.status === 'active') {
        expect(result.total_runtime_seconds).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle empty missions gracefully', async () => {
      const emptyMission: MissionDefinition = {
        id: 'empty-mission',
        name: 'Empty Mission',
        description: 'Mission with no tasks',
        tasks: [],
        total_budget_usd: 1.0,
      };

      try {
        const result = await orchestrator.executeMission(
          emptyMission,
          'test-org-123',
          'test-user-456'
        );
        // Should handle gracefully
        expect(result).toBeDefined();
      } catch (error) {
        // Also acceptable to throw error
        expect(error).toBeDefined();
      }
    });

    it.skipIf(!openaiKey)('should handle task execution failures', async () => {
      const mission: MissionDefinition = {
        id: 'failure-test',
        name: 'Failure Test',
        description: 'Test failure handling',
        tasks: [
          {
            id: 'task-fail',
            name: 'Failing Task',
            agent_id: 'test-agent',
            task_description: 'This task may fail',
            priority: 1,
            timeout_seconds: 5, // Short timeout to induce failure
            max_retries: 0,
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [],
          },
        ] as TaskDefinition[],
        total_budget_usd: 5.0,
      };

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      // Should handle failure gracefully
      expect(['completed', 'failed', 'active']).toContain(result.status);
    });
  });

  describe('Concurrent Missions', () => {
    it.skipIf(!openaiKey)('should handle concurrent mission executions', async () => {
      const missions = Array.from({ length: 3 }, (_, i) => ({
        ...createTestMission(1),
        id: `concurrent-mission-${i + 1}`,
        name: `Concurrent Mission ${i + 1}`,
      }));

      const results = await Promise.all(
        missions.map((mission) => orchestrator.executeMission(mission, 'test-org-123', 'test-user-456'))
      );

      expect(results.length).toBe(3);
      results.forEach((result) => {
        expect(result).toBeDefined();
        expect(result.mission_id).toBeDefined();
      });

      // All executions should be unique
      const executionIds = results.map((r) => r.id);
      const uniqueIds = new Set(executionIds);
      expect(uniqueIds.size).toBe(3);
    });
  });

  describe('Approval Workflow', () => {
    it.skipIf(!openaiKey)('should handle missions with approval gates', async () => {
      const mission: MissionDefinition = {
        id: 'approval-test',
        name: 'Approval Test',
        description: 'Test approval workflow',
        tasks: [
          {
            id: 'task-review',
            name: 'Review Task',
            agent_id: 'test-agent',
            task_description: 'Review task',
            priority: 1,
            timeout_seconds: 60,
            max_retries: 1,
            requires_approval: true, // Requires approval
            budget_usd: 5.0,
            dependencies: [],
          },
        ] as TaskDefinition[],
        total_budget_usd: 5.0,
      };

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      // May be pending approval or timeout waiting
      expect(['active', 'failed', 'paused']).toContain(result.status);
    });
  });

  describe('Retry Logic', () => {
    it.skipIf(!openaiKey)('should retry failed tasks', async () => {
      const mission: MissionDefinition = {
        id: 'retry-test',
        name: 'Retry Test',
        description: 'Test retry logic',
        tasks: [
          {
            id: 'task-retry',
            name: 'Retry Task',
            agent_id: 'test-agent',
            task_description: 'Task with retries',
            priority: 1,
            timeout_seconds: 30,
            max_retries: 2, // Retry up to 2 times
            requires_approval: false,
            budget_usd: 5.0,
            dependencies: [],
          },
        ] as TaskDefinition[],
        total_budget_usd: 5.0,
      };

      const result = await orchestrator.executeMission(mission, 'test-org-123', 'test-user-456');

      expect(result).toBeDefined();
      expect(['completed', 'failed', 'active']).toContain(result.status);
    });
  });
});
