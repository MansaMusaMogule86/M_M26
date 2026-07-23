# Prompt 04: Real Agent Runtime Foundation

Apply the operating contract. Build the real agent control plane after the identity and tenant-security exit gate passes.

## Architecture

MOGULS OS owns missions, context, Mogul coordination, permissions, approvals, budgets, artifacts and audit. A coding runtime such as OpenHands executes code work inside isolated workspaces. Custom reasoning loops may use a controlled state-machine runtime such as LangGraph. n8n remains a separate deterministic automation service. Models may come from approved cloud providers, OpenRouter or configured local inference.

Do not treat model names, prompt templates or n8n workflows as complete agents.

## Agent definition

Each persisted agent must include:

1. Organization and owning Mogul
2. Name, slug, purpose and lifecycle status
3. Versioned system instructions
4. Runtime type and configuration reference
5. Primary and fallback model policies
6. Tool allowlist
7. Read and write permissions
8. Approval requirements
9. Runtime, token and monetary budgets
10. Context and memory policy
11. Sandbox policy
12. Success criteria
13. Verification policy
14. Health and last verified activity
15. Version and provenance

## Initial workforce

Implement four usable definitions, but only activate integrations that are actually configured:

1. Repository Intelligence Agent with read-only repository access
2. Full Stack Coding Agent with isolated branch and file-write access
3. QA and Security Agent with independent verification access
4. CRM Automation Agent with governed workflow-selection capability

## Provider abstraction

Create typed adapters for model and execution providers. The mission domain must not depend directly on one vendor SDK. Validate configuration at server startup or adapter initialization. Expose truthful connected, disconnected, degraded and unavailable states. Add retry limits, timeouts, cancellation, structured errors and cost accounting.

## Tool governance

Every tool call must resolve:

1. Authenticated organization
2. Mission
3. Agent
4. Tool and requested action
5. Effective permission
6. Approval requirement
7. Budget availability
8. Input validation
9. Audit correlation identifier

Block shell, filesystem and Git operations outside the assigned workspace. Prohibit destructive Git commands by default. Prevent secret exfiltration and redact outputs. Require approval for merge, production deploy, permission changes, deletion and external communication.

## Sandbox interface

Design a runtime interface supporting create workspace, clone approved repository, create mission branch, execute command, read and patch files, collect diff, collect artifacts, cancel, enforce timeout and destroy workspace. Implement one real adapter if infrastructure is available and a tested fake adapter only for automated tests. The product UI must never present the fake adapter as live execution.

## Verification

Add tests for provider selection, permission denial, approval gating, budgets, cancellation, timeout, workspace path escape, secret redaction, disconnected states and audit event generation.

## Exit gate

The phase passes only when one agent can be invoked through the control plane in an isolated environment or a clearly documented local equivalent, every tool action is authorized and audited, and disconnected providers are reported truthfully. Do not yet claim the complete coding mission works.

