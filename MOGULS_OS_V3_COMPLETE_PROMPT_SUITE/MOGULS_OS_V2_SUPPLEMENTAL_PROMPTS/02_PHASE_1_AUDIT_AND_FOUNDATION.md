# Phase 1: Audit and Foundation

## Objective

Establish the actual repository state and protect the verified alpha before expanding it.

## Actions

1. Run the current lint, type check, tests and production build.
2. Map every route, layout, component, API route, migration, service and integration.
3. Classify each surface as working, partial, placeholder, demo, blocked or missing.
4. Search for fake metrics, dead controls, hardcoded connection states and exposed secrets.
5. Inspect Supabase tenancy, RLS and authorization boundaries.
6. Inspect the Mission Control screenshot against the implementation.
7. Identify duplicated or confusing navigation.
8. Preserve the working alpha in a safety branch.
9. Add environment validation without printing secret values.
10. Create the V3 domain contracts and migration plan.

## Foundation domains

Define typed contracts for organizations, projects, milestones, tasks, Moguls, capabilities, teams, agents, missions, plans, execution events, approvals, artifacts, memories, providers, usage, deployments and audit events.

## Acceptance

1. The original build still passes.
2. No secret appears in client code, logs or committed files.
3. Every visible demo state is labeled.
4. Every existing route has an owner and implementation status.
5. Tenant owned tables have an explicit RLS plan.
6. The lead has assigned non overlapping file ownership for Phase 2.
