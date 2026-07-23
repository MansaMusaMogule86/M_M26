# Prompt 05: First Complete Vertical Coding Mission

Apply the operating contract. Build one end-to-end mission that proves MOGULS OS is operational:

> Connect an approved GitHub repository, inspect one selected issue, generate an editable implementation plan, obtain founder approval, execute the fix in an isolated coding runtime, verify it independently, create a versioned artifact, record cost and audit evidence, and request approval before creating or merging a pull request.

## Required lifecycle

Use explicit validated states such as draft, analyzing, awaiting_plan_approval, approved, queued, running, awaiting_action_approval, verifying, completed, failed, cancelled and archived. Define legal transitions server side. Every transition creates a mission event.

## Required flow

1. Founder chooses an authorized organization, project, repository and issue.
2. Server validates membership, repository permission and integration health.
3. Repository Intelligence Agent inspects the repository read-only.
4. Sankore or the canonical Technology Mogul becomes lead; supporting Moguls are recommended with reasons.
5. The system generates a structured plan containing scope, affected areas, tasks, risks, tests, estimated cost and approval points.
6. Founder can edit the plan without editing hidden security rules.
7. Founder approval is persisted and consumed exactly once.
8. Coding Agent receives only authorized context and starts an isolated workspace.
9. It creates a mission branch, implements the approved scope and streams structured events.
10. Commands, file changes, model use, runtime and cost are recorded.
11. A code artifact and diff are versioned.
12. QA and Security Agent independently reviews the diff and reruns verification.
13. Failed checks return the mission to controlled remediation with bounded retries.
14. The mission completes only after acceptance criteria pass.
15. Pull-request creation and merge remain separately approval-gated.
16. Pulse receives a grounded completion or failure signal.

## User experience

Show facts, plan, active agents, live events, approvals, artifacts, verification, cost and final outcome. Streaming must survive refresh by rehydrating persisted state. Do not store mission truth only in browser memory.

## Failure handling

Support provider failure, repository denial, clone failure, timeout, cancelled mission, failed tests, exceeded budget, expired approval and partial artifact generation. Never convert these into a generic success state.

## Tests

Add unit and integration coverage for lifecycle transitions, idempotency, duplicate events, approval consumption, retry limits, cancellation, budget exhaustion, authorization, tenant isolation, artifact versioning and final verification. Run one safe real or local end-to-end mission and retain evidence.

## Exit gate

The phase passes only when a founder can complete the entire workflow using persisted data and at least one real execution provider, the independent verifier runs, the artifact is downloadable, costs and events are recorded, and protected actions cannot bypass approval.

