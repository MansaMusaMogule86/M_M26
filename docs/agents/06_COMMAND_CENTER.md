# Prompt 06: Command Center

Apply the operating contract. Build the complete three-region Command experience on top of real persisted mission data. Do not add decorative live states.

## Layout

1. Company Context Rail: active organization, company, project, repository, relevant memory, integration health and current constraints.
2. Intelligence Canvas: founder conversation, plan, evidence, Mogul positions, artifacts, decisions and actionable state.
3. Live Execution Rail: mission status, agents, tasks, events, approvals, verification, cost and runtime.

Implement `/command`, `/command/new`, `/command/[sessionId]` and `/command/[sessionId]/artifacts/[artifactId]`, reconciling existing routes rather than duplicating them.

## Command behavior

1. Convert founder intent into a structured draft mission.
2. Display assumptions and missing information.
3. Recommend Moguls and agents with reasons.
4. Produce an editable plan before execution.
5. Show approval scope and consequences clearly.
6. Stream persisted mission events.
7. Allow safe pause, cancel and resume behavior where supported.
8. Present artifacts in a workspace, not giant chat messages.
9. Expose verification evidence and unresolved failures.
10. Preserve session state across refresh and reconnect.

## Integrity

Every status displayed must derive from authoritative mission, task, approval, provider or verification data. No random percentages, fake terminal text, simulated activity dots or hardcoded success metrics. Progress is calculated from weighted milestones and completed task state.

## Mobile

On mobile, the Intelligence Canvas is primary, Company Context becomes a left drawer, Live Execution becomes a bottom sheet, the composer respects the keyboard safe area, and critical approvals remain reachable. No horizontal overflow.

## Exit gate

The phase passes when the first vertical coding mission can be initiated, approved, monitored, inspected and completed entirely through Command on desktop and mobile, including failure and reconnect cases.

