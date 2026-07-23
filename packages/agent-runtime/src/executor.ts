import type {
  AgentDefinition,
  AgentExecutionRequest,
  AgentExecutionResult,
  ExecutionSession,
  ProviderCostTracking,
} from '@moguls/shared-types';
import type { LLMProviderRouter } from '@moguls/model-fabric';
import { SessionManager } from './session-manager.js';
import { CostEnforcer } from './cost-enforcer.js';

export interface ExecutorConfig {
  organizationId: string;
  userId: string;
  session?: ExecutionSession;
}

/**
 * Main agent execution engine
 * Orchestrates agent runs with cost tracking, resource limits, and provider routing
 */
export class AgentExecutor {
  private sessionManager: SessionManager;
  private costEnforcer: CostEnforcer;
  private providerRouter: LLMProviderRouter;

  constructor(providerRouter: LLMProviderRouter) {
    this.sessionManager = new SessionManager();
    this.costEnforcer = new CostEnforcer();
    this.providerRouter = providerRouter;
  }

  async execute(
    agent: AgentDefinition,
    request: AgentExecutionRequest,
    config: ExecutorConfig
  ): Promise<AgentExecutionResult> {
    // Create or get execution session
    const session =
      config.session ||
      this.sessionManager.createSession(
        config.organizationId,
        config.userId,
        agent.id,
        request.budget_usd ?? agent.constraints.max_cost_per_execution_usd
      );

    const startTime = new Date();

    try {
      // Validate budget
      if (session.cost_used_usd >= session.sandbox.cost_budget.limit_usd) {
        throw new Error(`Budget exceeded for agent execution: $${session.cost_used_usd} used`);
      }

      // Execute agent with the configured model
      const model = agent.model_preference.primary;
      const maxSteps = request.max_steps ?? 5;
      const output = await this.executeWithRetry(
        agent,
        request,
        session,
        model,
        maxSteps
      );

      this.sessionManager.completeSession(session.id, 'completed');

      return {
        session_id: session.id,
        status: 'success',
        output,
        cost_usd: session.cost_used_usd,
        tools_called: [],
        completed_at: new Date(),
      };
    } catch (error) {
      this.sessionManager.completeSession(session.id, 'failed');

      return {
        session_id: session.id,
        status: 'failed',
        output: null,
        cost_usd: session.cost_used_usd,
        tools_called: [],
        errors: [error instanceof Error ? error.message : String(error)],
        completed_at: new Date(),
      };
    } finally {
      this.sessionManager.cleanup(session.id);
      this.costEnforcer.cleanup(session.id);
    }
  }

  private async executeWithRetry(
    agent: AgentDefinition,
    request: AgentExecutionRequest,
    session: ExecutionSession,
    model: string,
    maxSteps: number
  ): Promise<unknown> {
    const remainingBudget =
      session.sandbox.cost_budget.limit_usd - session.cost_used_usd;

    if (remainingBudget <= 0) {
      throw new Error('Insufficient budget for execution');
    }

    try {
      // Try primary provider first, with fallback chain
      const primaryProvider = (agent.model_preference.preferred_provider ?? 'openai') as
        | 'openai'
        | 'anthropic'
        | 'ollama';
      const fallbackProviders = agent.model_preference.fallback
        .map((m: string) => {
          if (m.includes('gpt')) return 'openai';
          if (m.includes('claude')) return 'anthropic';
          return 'ollama';
        })
        .filter((p: string, i: number, arr: string[]) => arr.indexOf(p) === i && p !== primaryProvider) as Array<
        'openai' | 'anthropic' | 'ollama'
      >;

      const response = await this.providerRouter.executeWithFallback(
        primaryProvider,
        fallbackProviders,
        {
          model,
          messages: [{ role: 'user', content: request.task_description }],
          maxTokens: 2048,
          temperature: 0.7,
        }
      );

      // Track cost
      const costUsd = response.cost.totalCostUsd;
      this.sessionManager.updateCost(session.id, costUsd);

      const tracking: ProviderCostTracking = {
        id: `tracking-${Date.now()}`,
        organization_id: session.organization_id,
        provider: primaryProvider,
        model,
        usage_type: 'input_tokens',
        quantity: response.usage.inputTokens,
        cost_usd: response.cost.inputCostUsd,
        recorded_at: new Date(),
        month: new Date().toISOString().slice(0, 7),
      };

      this.costEnforcer.recordCost(session.organization_id, session.id, costUsd, tracking);

      return {
        content: response.content,
        model,
        tokens: response.usage,
        cost: response.cost,
      };
    } catch (error) {
      throw new Error(`Agent execution failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  getSession(sessionId: string): ExecutionSession | null {
    return this.sessionManager.getSession(sessionId);
  }

  getActiveSessions(organizationId: string): ExecutionSession[] {
    return this.sessionManager.getActiveSessions(organizationId);
  }

  pauseSession(sessionId: string): void {
    this.sessionManager.pauseSession(sessionId);
  }

  resumeSession(sessionId: string): void {
    this.sessionManager.resumeSession(sessionId);
  }
}
