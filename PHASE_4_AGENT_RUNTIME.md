# PHASE 4: Agent Runtime Foundation

**Objective:** Build the real agent control plane with model routing, tool authorization, workspace sandboxing, and execution governance.

**Start Date:** 2026-07-23  
**Dependencies:** Phase 3 (Identity, Tenant & Security Foundation) ✅  
**Next Phase:** Phase 5 (Mission Orchestration & Execution)

---

## Overview

Phase 4 builds the foundational runtime infrastructure for autonomous agent execution within MOGULS OS. This phase does NOT implement mission-level orchestration (that's Phase 5), but rather provides the core capabilities agents need to operate safely within organization boundaries.

**Key Distinction:** Phase 4 = Agent Control Plane. Phase 5 = Mission Orchestration.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│ PHASE 3: Identity Layer (✅ Complete)                    │
│ - Supabase Auth, 7-role RBAC, RLS isolation             │
└─────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────┐
│ PHASE 4: Agent Runtime Foundation (Building)             │
│                                                           │
│ 1. Agent Definitions & Registry                          │
│    - Agent metadata, capabilities, constraints           │
│                                                           │
│ 2. Model Provider Adapter Layer                          │
│    - Unified interface to OpenAI, Anthropic, Ollama      │
│    - Fallback routing, rate limiting, cost tracking      │
│                                                           │
│ 3. Tool Permission & Governance                          │
│    - Tool definitions with permission requirements       │
│    - Approval gates for sensitive operations             │
│                                                           │
│ 4. Workspace Sandbox Interface                           │
│    - Isolated execution environment per org              │
│    - File systems, API boundaries, cost limits           │
│                                                           │
│ 5. Execution Authorization                              │
│    - Role-based tool access controls                     │
│    - Organization-scoped resource access                 │
│                                                           │
│ 6. Provider Integration                                  │
│    - Cost tracking per organization                      │
│    - Usage monitoring and rate limits                    │
│    - Token budgeting and enforcement                     │
│                                                           │
│ 7. Foundation Event Logging                              │
│    - Tool invocations audited                            │
│    - Agent decisions logged                              │
│    - Error tracking and recovery                         │
└─────────────────────────────────────────────────────────┘
                          ↑
┌─────────────────────────────────────────────────────────┐
│ PHASE 5: Mission Orchestration & Execution (Future)      │
│ - Mission state machine, task dependency graphs          │
│ - Approval workflows, artifact creation                  │
│ - Multi-agent coordination                               │
└─────────────────────────────────────────────────────────┘
```

---

## Components to Implement

### 1. Agent Registry & Definitions (`apps/shared-types/src/agents.ts`)

```typescript
interface AgentDefinition {
  id: string;
  name: string;
  version: string;
  description: string;
  capabilities: string[];
  permissions_required: string[];
  model_preference: ModelPreference;
  constraints: AgentConstraints;
  created_at: Date;
}

interface AgentConstraints {
  max_tools_per_execution: number;
  max_tool_calls_per_minute: number;
  max_cost_per_execution_usd: number;
  allowed_organizations: string[]; // empty = all orgs
  blocked_organizations: string[];
  requires_approval_for: string[];
}
```

**Status:** 🔧 To Create

### 2. Model Provider Adapter (`apps/model-fabric/src/providers/`)

Unified interface to handle multiple LLM providers:

- **OpenAI Adapter** - GPT-4, GPT-3.5-turbo with cost tracking
- **Anthropic Adapter** - Claude 3.5 Sonnet with token budgeting  
- **Ollama Adapter** - Local model support for cost-sensitive orgs
- **Provider Router** - Fallback chains, load balancing
- **Cost Tracker** - Per-org, per-model cost accounting

**Status:** ✅ Partially Exists (needs Phase 4 hardening)

### 3. Tool Permission System (`apps/web/lib/tools.ts`)

```typescript
interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  schema: JSONSchema;
  permission_level: 'public' | 'member' | 'admin' | 'owner';
  approval_required: boolean;
  cost_per_call_usd: number;
  rate_limit: RateLimit;
}

interface ToolPermission {
  tool_id: string;
  role: UserRole;
  allowed: boolean;
  requires_approval: boolean;
  rate_limits: RateLimit;
}
```

**Status:** 🔧 To Create

### 4. Workspace Sandbox Interface

Provides isolated execution context for agents:

```typescript
interface WorkspaceSandbox {
  organizationId: string;
  userId: string;
  sessionId: string;
  
  // Resource access
  allowedTools: string[];
  costBudget: {
    used_usd: number;
    limit_usd: number;
  };
  
  // File system access
  tempDir: string;
  workDir: string;
  
  // API access
  headers: {
    'x-organization-id': string;
    'x-user-id': string;
    'x-session-id': string;
  };
}
```

**Status:** 🔧 To Create

### 5. Authorization Layer (`apps/web/lib/tool-auth.ts`)

Extend Phase 3 auth to tool-level access control:

```typescript
async function authorizeTool(
  toolId: string,
  action: 'invoke' | 'configure',
  context: AuthorizedContext
): Promise<void> {
  // 1. Check role-based permission
  // 2. Check approval gate if required
  // 3. Check cost budget
  // 4. Check rate limits
  // 5. Log authorization decision
}
```

**Status:** 🔧 To Create

### 6. Provider API Routes

Routes for agent execution in orchestrator:

- `POST /api/agents/execute` - Execute agent with tools
- `GET /api/agents/list` - List available agents
- `GET /api/agents/:id` - Get agent definition
- `GET /api/tools/list` - List available tools
- `POST /api/tools/:id/invoke` - Invoke tool (with auth + audit)
- `GET /api/models/list` - List model options
- `GET /api/workspace/info` - Get current sandbox context

**Status:** 🔧 To Create

### 7. Database Schema Enhancements (`supabase/migrations/0013_agent_runtime.sql`)

New tables:
- `agents` - Agent definitions and metadata
- `agent_versions` - Version history
- `tools` - Tool definitions
- `tool_permissions` - Role-based tool access
- `provider_credentials` - Encrypted API keys
- `execution_sessions` - Sandbox contexts
- `tool_invocations` - Audit trail for tool calls
- `model_cost_tracking` - Usage and billing per org

**Status:** 🔧 To Create

### 8. Configuration & Seed Data

Agent definitions for eight Moguls:
- **Intelligence** - Analysis and research tools
- **AI** - Model training and fine-tuning
- **Venture** - Deal evaluation and sourcing
- **Capital** - Financial analysis and modeling
- **Growth** - Marketing and user acquisition
- **Studio** - Creative and design tools
- **Innovation** - Experimentation framework
- **Knowledge** - Documentation and learning

Tool definitions:
- Code execution (sandboxed)
- File operations (org-scoped)
- API integrations (rate-limited)
- Data analysis (cost-tracked)
- Web scraping (with approval gates)

**Status:** 🔧 To Create

---

## Implementation Sequence

### Week 1: Foundation
- [ ] Agent registry schema and API
- [ ] Tool definition system
- [ ] Basic provider adapter interface
- [ ] Workspace sandbox interface

### Week 2: Authorization & Security
- [ ] Tool permission enforcement
- [ ] Cost budget enforcement
- [ ] Rate limit implementation
- [ ] Approval gate system

### Week 3: Provider Integration
- [ ] OpenAI provider adapter
- [ ] Anthropic provider adapter
- [ ] Ollama provider adapter
- [ ] Provider router with fallbacks

### Week 4: Testing & Hardening
- [ ] Integration tests
- [ ] Cost tracking verification
- [ ] Cross-tenant isolation tests
- [ ] Performance optimization

---

## Exit Gate Requirements

Phase 4 is complete when:

1. ✅ Agent definitions load from database
2. ✅ Tools require proper authorization before execution
3. ✅ Cost budgets prevent overspend
4. ✅ Organization A cannot access Organization B's agents/tools
5. ✅ Provider credentials never exposed to client
6. ✅ Tool invocations are audited with org context
7. ✅ All tests pass (22+ test cases)
8. ✅ TypeScript strict mode passes
9. ✅ Build succeeds with no warnings

---

## Not Included (Phase 5+)

- Mission state machine
- Task dependency graphs
- Multi-agent coordination
- Approval workflows
- Artifact creation
- Agent reasoning display
- Performance optimization
- Advanced scheduling

---

## Success Criteria

| Criterion | Pass Condition |
|-----------|---|
| Security | Organization data isolated via RLS + app-level validation |
| Cost Control | Cost limits enforced, overspend prevented |
| Authorization | Only authorized roles can invoke each tool |
| Auditability | Every tool call logged with org + user context |
| Provider Support | 3+ LLM providers supported with fallback |
| Sandbox | Agents operate in isolated contexts per org |
| Extensibility | New agents/tools addable without code changes |
| Performance | Tool invocation <500ms including auth checks |

---

## Next Phase (Phase 5)

Phase 5 will build on Phase 4's foundation to implement:
- Mission orchestration with state machine
- Task dependency resolution
- Multi-agent coordination
- Approval workflows
- Artifact creation
- Real execution lifecycle
- Progress reporting

Phase 4 provides the building blocks; Phase 5 orchestrates them.

