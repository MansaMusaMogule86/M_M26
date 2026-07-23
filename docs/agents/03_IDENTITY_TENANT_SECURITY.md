# Prompt 03: Identity, Tenant and Security Foundation

Apply the permanent operating contract and use the completed repository audit as evidence. Implement the minimum secure multi-tenant foundation required before connecting real execution agents.

## Required outcomes

1. Real authentication replaces hardcoded user identity.
2. Server-side session resolution becomes the source of user and organization context.
3. Organizations, memberships, invitations, workspace selection, roles and permissions are reconciled with the existing schema.
4. Protected API routes and server actions enforce authorization.
5. Tenant-protected tables enforce database isolation using Row Level Security when Supabase/Postgres is used.
6. Audit events record sensitive decisions and mutations without recording secrets.
7. Approval records support pending, approved, rejected, expired and consumed states.
8. Usage and cost limits have enforceable server-side foundations.

## Required roles

Platform Owner, Organization Owner, Administrator, Operator, Approver, Member and Viewer.

Create an explicit permission matrix. Roles are bundles of permissions, not scattered string checks. Platform-owner access must be deliberately implemented and audited, not achieved through accidental policy bypass.

## Authorization rules

1. Never trust `organization_id`, `user_id`, role, cost or approval state sent by the browser.
2. Verify resource ownership on the server.
3. Scope queries by authenticated organization.
4. Validate request bodies and route parameters.
5. Protect file and artifact access.
6. Encrypt integration credentials using a server-controlled mechanism.
7. Redact credentials, tokens, personal data and model secrets from logs.
8. Add rate and cost abuse controls at relevant boundaries.

## Database work

Inspect before migrating. Reuse valid tables and constraints. Add safe forward migrations for only the missing capabilities. Include foreign keys, unique constraints, timestamps, lifecycle validation and indexes. Enable RLS on all tenant-protected tables and create policies for each permitted operation.

Audit append-only behavior must be enforced as strongly as the existing platform permits. Normal application roles must not update or delete audit events. Privileged operational access must be narrowly documented.

## Tests

Add automated tests proving:

1. Anonymous users cannot access protected data.
2. A member can access authorized resources in their organization.
3. A viewer cannot perform mutations.
4. An approver can act only within authorized scope.
5. Organization A cannot read, update or delete Organization B records.
6. Forged organization identifiers do not bypass isolation.
7. Protected API routes reject missing and insufficient authorization.
8. Approval state cannot be forged client side.
9. Audit events cannot be mutated through normal application access.
10. Secrets do not appear in client bundles or representative logs.

Run schema validation, type checking, linting, tests and a production build. If a hosted database is unavailable, run local equivalents and label hosted verification as blocked rather than passed.

## Exit gate

The phase is complete only when real server-side identity is used, the permission matrix is enforced, cross-tenant tests pass, critical protected routes are covered, and no known provider secret reaches the browser. Do not connect a real coding runtime before this gate passes.

