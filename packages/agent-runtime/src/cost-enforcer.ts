import type {
  AgentConstraints,
  ProviderCostTracking,
  ModelOption,
  ExecutionSession,
} from '@moguls/shared-types';

/**
 * Enforces cost budgets and tracks spending per organization, agent, and session
 */
export class CostEnforcer {
  private monthlySpending = new Map<string, Map<string, number>>(); // org -> month -> cost
  private sessionCosts = new Map<string, number>(); // session -> cost

  /**
   * Check if a cost would exceed budget limits
   */
  canAffordCost(
    organizationId: string,
    session: ExecutionSession,
    constraints: AgentConstraints,
    estimatedCostUsd: number
  ): boolean {
    const wouldExceedSessionBudget =
      session.cost_used_usd + estimatedCostUsd > session.sandbox.cost_budget.limit_usd;

    const wouldExceedConstraint =
      session.cost_used_usd + estimatedCostUsd > constraints.max_cost_per_execution_usd;

    return !wouldExceedSessionBudget && !wouldExceedConstraint;
  }

  /**
   * Record cost for a tool invocation or model call
   */
  recordCost(
    organizationId: string,
    sessionId: string,
    costUsd: number,
    tracking: ProviderCostTracking
  ): void {
    this.sessionCosts.set(
      sessionId,
      (this.sessionCosts.get(sessionId) ?? 0) + costUsd
    );

    const month = tracking.month; // YYYY-MM
    if (!this.monthlySpending.has(organizationId)) {
      this.monthlySpending.set(organizationId, new Map());
    }

    const orgMonthly = this.monthlySpending.get(organizationId)!;
    const current = orgMonthly.get(month) ?? 0;
    orgMonthly.set(month, current + costUsd);
  }

  /**
   * Get total cost for a session
   */
  getSessionCost(sessionId: string): number {
    return this.sessionCosts.get(sessionId) ?? 0;
  }

  /**
   * Get monthly spending for organization
   */
  getMonthlySpending(organizationId: string, month: string): number {
    return this.monthlySpending.get(organizationId)?.get(month) ?? 0;
  }

  /**
   * Calculate estimated cost for a model call
   */
  estimateCost(
    model: ModelOption,
    estimatedInputTokens: number,
    estimatedOutputTokens: number
  ): number {
    const inputCost = (model.cost_per_1m_input_tokens / 1_000_000) * estimatedInputTokens;
    const outputCost = (model.cost_per_1m_output_tokens / 1_000_000) * estimatedOutputTokens;
    return inputCost + outputCost;
  }

  /**
   * Check rate limits - tokens per minute
   */
  canExecuteToolCall(session: ExecutionSession): boolean {
    const minutesSinceStart =
      (new Date().getTime() - session.started_at.getTime()) / (1000 * 60);

    if (minutesSinceStart < 1) {
      return session.tools_invoked.length < session.sandbox.rate_limits.tool_calls_per_minute;
    }

    // For longer sessions, check if we haven't exceeded the average rate
    return session.tools_invoked.length / minutesSinceStart <
      session.sandbox.rate_limits.tool_calls_per_minute
      ? true
      : false;
  }

  /**
   * Clean up cost tracking for a session
   */
  cleanup(sessionId: string): void {
    this.sessionCosts.delete(sessionId);
  }
}
