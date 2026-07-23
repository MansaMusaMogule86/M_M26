# Prompt 02: Repository Truth Audit

Apply the permanent operating contract. Perform a comprehensive, read-first audit of the current MOGULS OS repository. Do not make major product changes during this phase. Small non-functional inspection helpers are allowed only when necessary and must be disclosed.

## Audit objectives

Establish the repository truth before implementation. Inspect:

1. Framework, runtime, package manager and dependency versions
2. Complete source and configuration structure
3. Existing routes and route protection
4. Database schema, migrations, seed data, functions, triggers and indexes
5. Authentication and session flow
6. Roles, permissions and server-side authorization
7. Row Level Security policies and tenant scoping
8. Command, Empire, Projects, Moguls, Agents, Workflows, Memory, Approvals, Integrations, Analytics, Governance and Settings
9. Mission lifecycle, task persistence, events and approvals
10. Existing model providers and orchestration logic
11. Repository, terminal, browser, GitHub, Supabase, deployment and n8n integrations
12. Tests, CI/CD, linting, type checking and production build
13. Static, mock, seeded, duplicated and fake data paths
14. Error handling, observability and audit logging
15. Mobile behavior, accessibility and performance risks
16. Exposed secrets, unsafe client variables and sensitive logging

Use repository search and direct file inspection. Run existing non-destructive checks. Do not assume documentation matches code.

## Canonical product inventory to reconcile

Global navigation:

* Core: Command, Empire, Projects, Moguls
* Operations: Agents, Workflows, Memory, Approvals
* Empire Intelligence: Pulse, Company Twin, War Room, Rivals, Expansion, Stability, Future Branches, Audit
* System: Integrations, Analytics, Governance, Settings

Project navigation:

Overview, Twin, Roadmap, Tasks, Missions, Moguls, Agents, Artifacts, Approvals, Deployments, Costs, Risks, Activity, Settings.

Verify existing and missing routes for `/command`, `/empire`, `/empire/projects`, `/think`, `/intelligence/*`, `/artifacts/*` and every nested project route. Identify redirects, duplicate concepts and dead routes.

## Data inventory

Map whether the current schema already supports organizations, members, invitations, companies, projects, milestones, tasks, dependencies, risks, Moguls, capabilities, agents, tools, workflows and versions, missions and assignments, mission tasks and events, approvals, artifacts and versions, integrations and health, memory, company events, intelligence signals, Pulse, Twins, War Rooms, Rivals, Expansion, Stability, Future Branches, decisions, outcomes, audit, usage, costs, deployments and notifications.

Do not recommend duplicate tables when an existing model can be safely extended.

## Required deliverables

Create repository-local audit artifacts in an appropriate documentation directory:

1. Current architecture map
2. Route inventory with implementation and protection status
3. Database inventory with tenant scope and RLS status
4. Authentication and authorization assessment
5. Existing mission sequence
6. Existing Mogul and agent capability matrix
7. Integration inventory and health truth
8. Static/demo/fake data report
9. Security and privacy risk register
10. Performance and reliability risk register
11. Complete gap matrix using the permanent truth labels
12. Exact phased implementation plan
13. Expected files and migrations by phase
14. Credential and external dependency register
15. Recommended first vertical mission

## Canonical Mogul warning

Investigate conflicting ownership definitions before agents are operationalized. Earlier product language identifies Sankore as the Technology Mogul, while another audit reportedly assigned Dendi to Engineering and Sankore to Workforce. Locate the authoritative source, report every conflicting reference and propose one migration-safe canonical mapping. Do not silently choose or rewrite it.

## Exit gate

The phase passes only if the audit is evidence-backed, existing checks were run where possible, every major subsystem is classified, and the first vertical mission can be stated with known dependencies. Stop after the phase report. Do not begin implementation until the founder or controlling workflow starts Prompt 03.

