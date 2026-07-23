import type { ExecutionSession, WorkspaceSandbox } from '@moguls/shared-types';

/**
 * Manages agent execution sessions - tracks active sessions, lifecycle, and cleanup
 */
export class SessionManager {
  private sessions = new Map<string, ExecutionSession>();

  createSession(
    organizationId: string,
    userId: string,
    agentId: string,
    budget: number
  ): ExecutionSession {
    const sessionId = `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const session: ExecutionSession = {
      id: sessionId,
      organization_id: organizationId,
      user_id: userId,
      agent_id: agentId,
      status: 'active',
      started_at: new Date(),
      sandbox: this.createSandbox(organizationId, userId, sessionId, agentId, budget),
      cost_used_usd: 0,
      tools_invoked: [],
      created_at: new Date(),
    };

    this.sessions.set(sessionId, session);
    return session;
  }

  private createSandbox(
    organizationId: string,
    userId: string,
    sessionId: string,
    agentId: string,
    costBudget: number
  ): WorkspaceSandbox {
    return {
      organization_id: organizationId,
      user_id: userId,
      session_id: sessionId,
      agent_id: agentId,
      allowed_tools: [],
      allowed_models: [],
      cost_budget: {
        used_usd: 0,
        limit_usd: costBudget,
      },
      rate_limits: {
        tool_calls_per_minute: 60,
        model_calls_per_minute: 30,
      },
      temp_dir: `/tmp/${sessionId}`,
      work_dir: `/workspace/${sessionId}`,
      headers: {
        'x-session-id': sessionId,
        'x-organization-id': organizationId,
        'x-user-id': userId,
      },
      start_time: new Date(),
      timeout_ms: 300000, // 5 minutes
    };
  }

  getSession(sessionId: string): ExecutionSession | null {
    return this.sessions.get(sessionId) ?? null;
  }

  updateCost(sessionId: string, costDelta: number): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.cost_used_usd += costDelta;
      session.sandbox.cost_budget.used_usd += costDelta;
    }
  }

  recordToolInvocation(sessionId: string, toolId: string): void {
    const session = this.sessions.get(sessionId);
    if (session && !session.tools_invoked.includes(toolId)) {
      session.tools_invoked.push(toolId);
    }
  }

  completeSession(sessionId: string, status: 'completed' | 'failed' | 'cancelled'): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = status;
      session.completed_at = new Date();
    }
  }

  pauseSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.status = 'paused';
    }
  }

  resumeSession(sessionId: string): void {
    const session = this.sessions.get(sessionId);
    if (session && session.status === 'paused') {
      session.status = 'active';
    }
  }

  getActiveSessions(organizationId: string): ExecutionSession[] {
    return Array.from(this.sessions.values()).filter(
      (session) =>
        session.organization_id === organizationId &&
        (session.status === 'active' || session.status === 'paused')
    );
  }

  cleanup(sessionId: string): void {
    this.sessions.delete(sessionId);
  }
}
