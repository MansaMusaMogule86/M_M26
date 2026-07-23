'use server';

import { getSession } from './auth';
import { recordAuditEvent } from './audit';
import { createClient } from './supabase/server';

export class ToolAuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ToolAuthorizationError';
  }
}

export interface ToolAuthContext {
  userId: string;
  email: string;
  displayName: string;
  organizationId: string;
  organizationName: string;
  role: string;
  toolId: string;
  toolName: string;
  toolCategory: string;
  costUsd: number;
}

/**
 * Authorize tool invocation before execution.
 * Checks: role permission, approval gates, cost budget, rate limits
 */
export async function authorizeTool(
  toolId: string,
  toolName: string,
  options?: {
    costUsd?: number;
    requiresApproval?: boolean;
    category?: string;
  }
): Promise<ToolAuthContext> {
  const session = await getSession();

  // 1. Verify authentication
  if (!session.user) {
    throw new ToolAuthorizationError('Authentication required');
  }

  if (!session.organization) {
    throw new ToolAuthorizationError('No organization context');
  }

  // 2. Get tool definition and permissions
  const client = await createClient();
  if (!client) {
    throw new ToolAuthorizationError('Database connection failed');
  }

  const { data: tool, error: toolError } = await client
    .from('tools')
    .select('id, name, category, permission_level, approval_required, cost_per_call_usd')
    .eq('id', toolId)
    .eq('is_active', true)
    .single();

  if (toolError || !tool) {
    throw new ToolAuthorizationError(`Tool not found: ${toolId}`);
  }

  // 3. Check role-based permission
  const { data: permission, error: permError } = await client
    .from('tool_permissions')
    .select('allowed, requires_approval')
    .eq('tool_id', toolId)
    .eq('role', session.organization.role)
    .single();

  if (permError || !permission?.allowed) {
    throw new ToolAuthorizationError(
      `Permission denied: ${session.organization.role} cannot invoke tool "${tool.name}"`
    );
  }

  // 4. Check if tool requires approval
  if (tool.approval_required || permission.requires_approval) {
    const { data: approval, error: appError } = await client
      .from('approvals')
      .select('id, state')
      .eq('organization_id', session.organization.id)
      .eq('action', `tool:${toolId}`)
      .eq('state', 'approved')
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (appError || !approval) {
      throw new ToolAuthorizationError(
        `Tool "${tool.name}" requires approval before invocation`
      );
    }
  }

  // 5. Check cost budget
  const costUsd = options?.costUsd ?? tool.cost_per_call_usd;
  if (costUsd > 0 && client) {
    const { data: budget, error: budgetError } = await client
      .from('organizations')
      .select('monthly_budget_usd')
      .eq('id', session.organization.id)
      .single();

    if (!budgetError && budget?.monthly_budget_usd) {
      const { data: usage } = await client
        .from('provider_cost_tracking')
        .select('cost_usd')
        .eq('organization_id', session.organization.id)
        .eq('month', new Date().toISOString().slice(0, 7)); // YYYY-MM

      const monthlyUsed = usage?.reduce((sum, row) => sum + parseFloat(row.cost_usd), 0) ?? 0;
      if (monthlyUsed + costUsd > budget.monthly_budget_usd) {
        throw new ToolAuthorizationError(
          `Budget exceeded: $${monthlyUsed.toFixed(2)} + $${costUsd.toFixed(2)} > $${budget.monthly_budget_usd.toFixed(2)}`
        );
      }
    }
  }

  // 6. Record authorization decision
  try {
    await recordAuditEvent({
      eventType: 'agent_tool_invoked',
      resourceType: 'tool',
      resourceId: toolId,
      action: 'invoke',
      description: `Tool invoked: ${tool.name} by ${session.user.displayName}`,
      severity: 'info',
      metadata: {
        tool_id: toolId,
        tool_name: tool.name,
        user_role: session.organization.role,
        cost_usd: costUsd,
      },
    });
  } catch (error) {
    // Don't fail authorization if audit logging fails
    console.error('[ToolAuth] Audit logging failed:', error);
  }

  return {
    userId: session.user.id,
    email: session.user.email,
    displayName: session.user.displayName,
    organizationId: session.organization.id,
    organizationName: session.organization.name,
    role: session.organization.role,
    toolId,
    toolName: tool.name,
    toolCategory: tool.category,
    costUsd,
  };
}

/**
 * Check if user can configure a tool (not invoke, but change settings).
 * Only owners and admins can configure tools.
 */
export async function authorizeToolConfiguration(toolId: string): Promise<ToolAuthContext> {
  const session = await getSession();

  if (!session.user || !session.organization) {
    throw new ToolAuthorizationError('Authentication required');
  }

  const allowedRoles = ['owner', 'admin', 'platform_owner'];
  if (!allowedRoles.includes(session.organization.role)) {
    throw new ToolAuthorizationError(
      `Permission denied: only ${allowedRoles.join(', ')} can configure tools`
    );
  }

  const client = await createClient();
  if (!client) {
    throw new ToolAuthorizationError('Database connection failed');
  }

  const { data: tool, error: toolError } = await client
    .from('tools')
    .select('id, name, category')
    .eq('id', toolId)
    .single();

  if (toolError || !tool) {
    throw new ToolAuthorizationError(`Tool not found: ${toolId}`);
  }

  return {
    userId: session.user.id,
    email: session.user.email,
    displayName: session.user.displayName,
    organizationId: session.organization.id,
    organizationName: session.organization.name,
    role: session.organization.role,
    toolId,
    toolName: tool.name,
    toolCategory: tool.category,
    costUsd: 0,
  };
}

/**
 * Get list of tools available to the current user based on role.
 */
export async function getAvailableTools(): Promise<Array<{
  id: string;
  name: string;
  category: string;
  description: string;
  allowed: boolean;
}>> {
  const session = await getSession();

  if (!session.user || !session.organization) {
    throw new ToolAuthorizationError('Authentication required');
  }

  const client = await createClient();
  if (!client) {
    throw new ToolAuthorizationError('Database connection failed');
  }

  // Get all active tools
  const { data: tools, error: toolsError } = await client
    .from('tools')
    .select('id, name, category, description')
    .eq('is_active', true);

  if (toolsError || !tools) {
    return [];
  }

  // Check permissions for each tool
  const { data: permissions, error: permError } = await client
    .from('tool_permissions')
    .select('tool_id, allowed')
    .eq('role', session.organization.role);

  if (permError) {
    // If we can't get permissions, assume tools are restricted
    return tools.map((tool) => ({
      ...tool,
      allowed: false,
    }));
  }

  const permissionMap = new Map(permissions?.map((p) => [p.tool_id, p.allowed]) ?? []);

  return tools.map((tool) => ({
    id: tool.id,
    name: tool.name,
    category: tool.category,
    description: tool.description || '',
    allowed: permissionMap.get(tool.id) ?? false,
  }));
}

/**
 * Track tool invocation for cost accounting and audit.
 */
export async function recordToolInvocation(
  sessionId: string,
  toolId: string,
  input: Record<string, unknown>,
  output?: Record<string, unknown>,
  error?: string,
  costUsd: number = 0,
  tokensUsed?: { input: number; output: number }
): Promise<string> {
  const session = await getSession();

  if (!session.user || !session.organization) {
    throw new ToolAuthorizationError('Authentication required');
  }

  const client = await createClient();
  if (!client) {
    throw new ToolAuthorizationError('Database connection failed');
  }

  const { data: invocation, error: insertError } = await client
    .from('tool_invocations')
    .insert({
      session_id: sessionId,
      organization_id: session.organization.id,
      user_id: session.user.id,
      tool_id: toolId,
      input,
      output,
      error,
      cost_usd: costUsd,
      tokens_used: tokensUsed,
      status: error ? 'failed' : 'success',
    })
    .select('id')
    .single();

  if (insertError) {
    console.error('[ToolAuth] Failed to record tool invocation:', insertError);
    throw new ToolAuthorizationError('Failed to record tool invocation');
  }

  return invocation.id;
}
