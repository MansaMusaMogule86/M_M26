import type {
  MissionDefinition,
  MissionExecution,
  TaskExecution,
  TaskStatus,
  ApprovalRequest,
  WorkflowProgress,
} from '@moguls/shared-types';
import { AgentExecutor } from './executor.js';

/**
 * Orchestrates mission execution with task dependencies, approval gates, and progress tracking
 */
export class MissionOrchestrator {
  private agentExecutor: AgentExecutor;
  private taskExecutions = new Map<string, TaskExecution>();
  private approvalRequests = new Map<string, ApprovalRequest>();

  constructor(agentExecutor: AgentExecutor) {
    this.agentExecutor = agentExecutor;
  }

  /**
   * Execute a mission with all its tasks, respecting dependencies
   */
  async executeMission(
    mission: MissionDefinition,
    organizationId: string,
    userId: string
  ): Promise<MissionExecution> {
    const missionId = `mission-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const startTime = new Date();

    const execution: MissionExecution = {
      id: missionId,
      mission_id: mission.id,
      organization_id: organizationId,
      created_by: userId,
      status: 'active',
      started_at: startTime,
      total_cost_usd: 0,
      total_runtime_seconds: 0,
      success: false,
      created_at: new Date(),
    };

    try {
      // Build task dependency graph
      const taskGraph = this.buildDependencyGraph(mission.tasks);

      // Execute tasks in topological order
      const executionOrder = this.topologicalSort(taskGraph);

      for (const taskId of executionOrder) {
        const task = mission.tasks.find((t) => t.id === taskId);
        if (!task) continue;

        // Check dependencies
        const blockingDeps = this.getBlockingDependencies(
          taskId,
          taskGraph,
          this.taskExecutions
        );

        if (blockingDeps.length > 0) {
          // Task is blocked, skip for now
          const taskExec: TaskExecution = {
            id: `task-exec-${taskId}`,
            mission_execution_id: missionId,
            task_id: taskId,
            organization_id: organizationId,
            status: 'blocked',
            cost_usd: 0,
            runtime_seconds: 0,
            retry_count: 0,
            created_at: new Date(),
          };
          this.taskExecutions.set(taskId, taskExec);
          continue;
        }

        // Check if approval is required
        if (task.requires_approval) {
          const approval = await this.requestApproval(
            missionId,
            null,
            organizationId,
            userId,
            task.name,
            task.budget_usd
          );

          // Wait for approval (in real implementation, this would be async)
          if (approval.status !== 'approved') {
            const taskExec: TaskExecution = {
              id: `task-exec-${taskId}`,
              mission_execution_id: missionId,
              task_id: taskId,
              organization_id: organizationId,
              status: 'pending',
              cost_usd: 0,
              runtime_seconds: 0,
              retry_count: 0,
              created_at: new Date(),
            };
            this.taskExecutions.set(taskId, taskExec);
            continue;
          }
        }

        // Execute task with retries
        await this.executeTaskWithRetry(
          task,
          missionId,
          organizationId,
          userId
        );
      }

      // Determine mission success
      const taskExecValues = Array.from(this.taskExecutions.values());
      const allCompleted = taskExecValues.every(
        (t) => t.status === 'success' || t.status === 'skipped'
      );
      const hasFailures = taskExecValues.some((t) => t.status === 'failed');

      execution.status = allCompleted && !hasFailures ? 'completed' : 'failed';
      execution.success = allCompleted && !hasFailures;
      execution.total_cost_usd = taskExecValues.reduce((sum, t) => sum + t.cost_usd, 0);

      const endTime = new Date();
      execution.completed_at = endTime;
      execution.total_runtime_seconds = Math.floor(
        (endTime.getTime() - startTime.getTime()) / 1000
      );

      return execution;
    } catch (error) {
      execution.status = 'failed';
      execution.success = false;
      execution.error_message = error instanceof Error ? error.message : String(error);
      execution.completed_at = new Date();
      execution.total_runtime_seconds = Math.floor(
        (new Date().getTime() - startTime.getTime()) / 1000
      );

      return execution;
    }
  }

  private async executeTaskWithRetry(
    task: any,
    missionId: string,
    organizationId: string,
    userId: string
  ): Promise<void> {
    const taskExecId = `task-exec-${task.id}`;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= task.max_retries; attempt++) {
      try {
        const taskStartTime = new Date();

        // Get agent and execute
        const agent = await this.getAgent(task.agent_id, organizationId);
        const result = await this.agentExecutor.execute(
          agent,
          {
            agent_id: task.agent_id,
            task_description: task.task_description,
            budget_usd: task.budget_usd,
          },
          { organizationId, userId }
        );

        const taskEndTime = new Date();

        const taskExec: TaskExecution = {
          id: taskExecId,
          mission_execution_id: missionId,
          task_id: task.id,
          organization_id: organizationId,
          status: result.status === 'success' ? 'success' : 'failed',
          agent_session_id: result.session_id,
          started_at: taskStartTime,
          completed_at: taskEndTime,
          cost_usd: result.cost_usd,
          runtime_seconds: Math.floor(
            (taskEndTime.getTime() - taskStartTime.getTime()) / 1000
          ),
          output: result.output as Record<string, unknown>,
          retry_count: attempt,
          created_at: new Date(),
        };

        this.taskExecutions.set(task.id, taskExec);
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        if (attempt < task.max_retries) {
          // Wait before retry with exponential backoff
          await new Promise((resolve) =>
            setTimeout(resolve, Math.pow(2, attempt) * 1000)
          );
        }
      }
    }

    // All retries exhausted
    const taskExec: TaskExecution = {
      id: taskExecId,
      mission_execution_id: missionId,
      task_id: task.id,
      organization_id: organizationId,
      status: 'failed',
      cost_usd: 0,
      runtime_seconds: 0,
      ...(lastError?.message && { error: lastError.message }),
      retry_count: task.max_retries,
      created_at: new Date(),
    };

    this.taskExecutions.set(task.id, taskExec);
  }

  private buildDependencyGraph(tasks: any[]): Map<string, string[]> {
    const graph = new Map<string, string[]>();

    for (const task of tasks) {
      graph.set(task.id, []);
    }

    for (const task of tasks) {
      for (const dep of task.dependencies) {
        const deps = graph.get(dep.depends_on_task_id) ?? [];
        deps.push(task.id);
        graph.set(dep.depends_on_task_id, deps);
      }
    }

    return graph;
  }

  private topologicalSort(graph: Map<string, string[]>): string[] {
    const visited = new Set<string>();
    const result: string[] = [];

    const visit = (node: string) => {
      if (visited.has(node)) return;
      visited.add(node);

      for (const neighbor of graph.get(node) ?? []) {
        visit(neighbor);
      }

      result.push(node);
    };

    for (const node of graph.keys()) {
      visit(node);
    }

    return result;
  }

  private getBlockingDependencies(
    taskId: string,
    graph: Map<string, string[]>,
    executions: Map<string, TaskExecution>
  ): string[] {
    const blocking: string[] = [];

    // Find dependencies
    for (const [depId, dependents] of graph.entries()) {
      if (!dependents.includes(taskId)) continue;

      const depExec = executions.get(depId);
      if (!depExec || depExec.status === 'pending' || depExec.status === 'running') {
        blocking.push(depId);
      }
    }

    return blocking;
  }

  private async requestApproval(
    missionId: string,
    taskId: string | null,
    organizationId: string,
    requesterId: string,
    title: string,
    costUsd: number
  ): Promise<ApprovalRequest> {
    const approvalId = `approval-${Date.now()}`;

    const approval: ApprovalRequest = {
      id: approvalId,
      mission_execution_id: missionId,
      ...(taskId && { task_execution_id: taskId }),
      organization_id: organizationId,
      requester_id: requesterId,
      requested_from: [], // TODO: Determine approvers from organization hierarchy
      status: 'pending',
      title,
      description: `Approval required for ${title}`,
      ...(costUsd > 0 && { cost_usd: costUsd }),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      created_at: new Date(),
    };

    this.approvalRequests.set(approvalId, approval);
    return approval;
  }

  private async getAgent(agentId: string, organizationId: string): Promise<any> {
    // TODO: Fetch agent from database
    return {
      id: agentId,
      name: 'Task Agent',
      constraints: {
        max_cost_per_execution_usd: 100,
      },
      model_preference: {
        primary: 'gpt-4-turbo',
        fallback: ['claude-3-5-sonnet'],
        preferred_provider: 'openai',
      },
    };
  }

  getTaskExecution(taskId: string): TaskExecution | null {
    return this.taskExecutions.get(taskId) ?? null;
  }

  getProgress(missionId: string): WorkflowProgress {
    const executions = Array.from(this.taskExecutions.values()).filter(
      (t) => t.mission_execution_id === missionId
    );

    const completed = executions.filter((t) => t.status === 'success').length;
    const failed = executions.filter((t) => t.status === 'failed').length;
    const skipped = executions.filter((t) => t.status === 'skipped').length;
    const pending = executions.filter((t) => t.status === 'pending').length;

    const pendingApprovals = Array.from(this.approvalRequests.values()).filter(
      (a) => a.mission_execution_id === missionId && a.status === 'pending'
    ).length;

    return {
      mission_execution_id: missionId,
      total_tasks: executions.length,
      completed_tasks: completed,
      failed_tasks: failed,
      skipped_tasks: skipped,
      pending_approval_count: pendingApprovals,
      current_stage: 'execution',
      estimated_completion_seconds: 300,
      overall_progress_percent: Math.round(
        ((completed + failed + skipped) / executions.length) * 100
      ),
      last_updated: new Date(),
    };
  }
}
