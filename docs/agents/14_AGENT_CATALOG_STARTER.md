# Prompt 14: Starter Agent Catalog and Canonical Definitions

Use this prompt after Prompt 04 if the repository needs concrete seed definitions. Apply the operating contract and the canonical Mogul mapping approved by the founder.

Create versioned, tenant-aware definitions for the following initial workforce. Do not activate a tool or provider unless its connection and permissions are verified.

## Repository Intelligence Agent

Purpose: map an approved repository and produce evidence-backed architecture, risk and implementation artifacts.

Default permissions: repository read, safe search, dependency inspection and non-mutating check execution. No file writes, commits, pushes, merges or deployments.

Success: cited file evidence, complete inventory, truthful uncertainty and no unauthorized mutation.

## Full Stack Coding Agent

Purpose: implement approved changes inside an isolated mission workspace.

Default permissions: clone approved repository, create mission branch, read and patch files, install approved dependencies, run checks and create diff artifacts. Merge, deploy, destructive Git, secrets and external communication require approval or remain prohibited.

Success: approved scope implemented, tests and build pass, diff is reviewable, cost is recorded and no permission violation occurs.

## QA and Security Agent

Purpose: independently verify implementation, security boundaries and acceptance criteria.

Default permissions: read repository and candidate diff, run tests and security checks in an isolated verifier workspace, create findings and verification artifacts. It cannot silently rewrite the candidate it is judging.

Success: reproducible results, severity-ranked findings, explicit pass/fail and evidence for every acceptance criterion.

## CRM Automation Agent

Purpose: select and parameterize approved workflows for CRM and communication operations.

Default permissions: read scoped CRM context, call allowlisted workflow registry entries and verify returned state. Sending messages, deleting data, changing ownership or moving money requires explicit approval.

Success: schema-valid input, idempotent execution, verified destination result and complete audit correlation.

## Required seed shape

For each agent store name, slug, organization, owning Mogul, purpose, status, instruction version, runtime, model policy, tool allowlist, permission policy, approval policy, budgets, context policy, memory policy, sandbox policy, verification policy, health and provenance.

Expose these definitions in the Agents control center with operational status, capabilities, tools, permission level, current assignment, recent artifacts, success/failure rate, runtime, cost, approval requirements and last verified activity. Derive all statistics from data. Do not fabricate activity for empty agents.

