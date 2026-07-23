/**
 * Agent definitions and runtime types
 * Provides agent metadata, capabilities, constraints, and execution context
 */

export type AgentCapability =
  | 'code_execution'
  | 'data_analysis'
  | 'research'
  | 'creative'
  | 'financial'
  | 'planning'
  | 'integration'
  | 'monitoring';

export type ToolPermissionLevel = 'public' | 'member' | 'admin' | 'owner';

export interface ModelPreference {
  primary: string; // e.g., 'gpt-4-turbo', 'claude-3-5-sonnet'
  fallback: string[]; // e.g., ['gpt-3.5-turbo', 'claude-opus']
  requires_reasoning?: boolean;
  preferred_provider?: 'openai' | 'anthropic' | 'ollama';
}

export interface AgentConstraints {
  max_tools_per_execution: number;
  max_tool_calls_per_minute: number;
  max_cost_per_execution_usd: number;
  max_context_tokens?: number;
  allowed_organizations?: string[]; // empty or omitted = all orgs
  blocked_organizations?: string[];
  requires_approval_for: string[]; // tool IDs requiring approval
  sandbox_enabled: boolean;
}

export interface AgentDefinition {
  id: string;
  name: string;
  version: string;
  description: string;
  capabilities: AgentCapability[];
  permissions_required: string[];
  model_preference: ModelPreference;
  constraints: AgentConstraints;
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
}

export interface ToolSchema {
  type: 'object';
  properties: Record<string, {
    type: string;
    description: string;
    required?: boolean;
  }>;
  required: string[];
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  category: 'code' | 'data' | 'api' | 'file' | 'system' | 'integration';
  schema: ToolSchema;
  permission_level: ToolPermissionLevel;
  approval_required: boolean;
  cost_per_call_usd: number;
  rate_limit: {
    calls_per_minute: number;
    calls_per_hour: number;
  };
  created_at: Date;
  updated_at: Date;
  is_active: boolean;
}

export interface ToolPermissionGrant {
  tool_id: string;
  role: 'platform_owner' | 'owner' | 'admin' | 'operator' | 'approver' | 'member' | 'viewer';
  allowed: boolean;
  requires_approval: boolean;
  rate_limits?: {
    calls_per_minute: number;
    calls_per_hour: number;
  };
}

export interface WorkspaceSandbox {
  organization_id: string;
  user_id: string;
  session_id: string;
  agent_id: string;

  // Resource access
  allowed_tools: string[];
  allowed_models: string[];

  // Cost tracking
  cost_budget: {
    used_usd: number;
    limit_usd: number;
  };

  // Rate limiting
  rate_limits: {
    tool_calls_per_minute: number;
    model_calls_per_minute: number;
  };

  // File system access (sandboxed)
  temp_dir: string;
  work_dir: string;

  // Headers for internal API calls
  headers: Record<string, string>;

  // Execution metadata
  start_time: Date;
  timeout_ms: number;
}

export interface ExecutionSession {
  id: string;
  organization_id: string;
  user_id: string;
  agent_id: string;
  status: 'active' | 'paused' | 'completed' | 'failed' | 'cancelled';
  started_at: Date;
  completed_at?: Date;
  sandbox: WorkspaceSandbox;
  cost_used_usd: number;
  tools_invoked: string[];
  created_at: Date;
}

export interface ToolInvocation {
  id: string;
  session_id: string;
  organization_id: string;
  user_id: string;
  tool_id: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  cost_usd: number;
  tokens_used?: {
    input: number;
    output: number;
  };
  invoked_at: Date;
  completed_at?: Date;
  created_at: Date;
}

export interface ProviderCostTracking {
  id: string;
  organization_id: string;
  provider: 'openai' | 'anthropic' | 'ollama';
  model: string;
  usage_type: 'input_tokens' | 'output_tokens' | 'requests';
  quantity: number;
  cost_usd: number;
  recorded_at: Date;
  month: string; // YYYY-MM for billing cycles
}

export interface ModelOption {
  id: string;
  provider: 'openai' | 'anthropic' | 'ollama';
  model_id: string;
  display_name: string;
  context_window: number;
  max_output_tokens: number;
  cost_per_1m_input_tokens: number;
  cost_per_1m_output_tokens: number;
  supports_vision: boolean;
  supports_function_calling: boolean;
  is_active: boolean;
}

export interface AgentExecutionRequest {
  agent_id: string;
  task_description: string;
  tools?: string[];
  max_steps?: number;
  budget_usd?: number;
  approvals?: string[];
}

export interface AgentExecutionResult {
  session_id: string;
  status: 'success' | 'failed' | 'cancelled';
  output: unknown;
  cost_usd: number;
  tokens_used?: {
    input: number;
    output: number;
  };
  tools_called: ToolInvocation[];
  errors?: string[];
  completed_at: Date;
}
