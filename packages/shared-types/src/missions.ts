/**
 * Mission and workflow execution types
 * Defines mission structure, tasks, approvals, and execution state
 */

export type TaskStatus = 'pending' | 'approved' | 'running' | 'success' | 'failed' | 'skipped' | 'blocked';
export type TaskPriority = 'critical' | 'high' | 'normal' | 'low';
export type MissionStatus = 'draft' | 'active' | 'paused' | 'completed' | 'failed' | 'cancelled';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'expired';

export interface TaskDependency {
  task_id: string;
  depends_on_task_id: string;
  condition?: 'success' | 'failure' | 'always'; // success = only run if dep succeeds, failure = only if dep fails, always = run regardless
}

export interface TaskDefinition {
  id: string;
  name: string;
  description: string;
  agent_id: string;
  task_description: string;
  priority: TaskPriority;
  timeout_seconds: number;
  max_retries: number;
  requires_approval: boolean;
  budget_usd: number;
  dependencies: TaskDependency[]; // Task IDs this depends on
  tags: string[];
}

export interface MissionDefinition {
  id: string;
  name: string;
  description: string;
  organization_id: string;
  owner_id: string;
  created_by: string;
  tasks: TaskDefinition[];
  total_budget_usd: number;
  estimated_duration_seconds: number;
  success_criteria: string[]; // Conditions for mission success
  failure_criteria: string[]; // Conditions for mission failure
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
}

export interface MissionExecution {
  id: string;
  mission_id: string;
  organization_id: string;
  created_by: string;
  status: MissionStatus;
  started_at: Date;
  completed_at?: Date;
  total_cost_usd: number;
  total_runtime_seconds: number;
  success: boolean;
  error_message?: string;
  created_at: Date;
}

export interface TaskExecution {
  id: string;
  mission_execution_id: string;
  task_id: string;
  organization_id: string;
  status: TaskStatus;
  agent_session_id?: string;
  started_at?: Date;
  completed_at?: Date;
  cost_usd: number;
  runtime_seconds: number;
  output?: Record<string, unknown>;
  error?: string;
  retry_count: number;
  approved_by?: string;
  approved_at?: Date;
  created_at: Date;
}

export interface ApprovalRequest {
  id: string;
  mission_execution_id: string;
  task_execution_id?: string;
  organization_id: string;
  requester_id: string;
  requested_from: string[]; // User IDs who can approve
  status: ApprovalStatus;
  title: string;
  description: string;
  cost_usd?: number;
  context?: Record<string, unknown>;
  expires_at: Date;
  approved_by?: string;
  approved_at?: Date;
  rejected_reason?: string;
  created_at: Date;
}

export interface WorkflowProgress {
  mission_execution_id: string;
  total_tasks: number;
  completed_tasks: number;
  failed_tasks: number;
  skipped_tasks: number;
  pending_approval_count: number;
  current_stage: string;
  estimated_completion_seconds: number;
  overall_progress_percent: number;
  last_updated: Date;
}

export interface MissionMetrics {
  mission_id: string;
  total_executions: number;
  successful_executions: number;
  failed_executions: number;
  total_cost_usd: number;
  average_duration_seconds: number;
  success_rate_percent: number;
  last_executed_at?: Date;
}
