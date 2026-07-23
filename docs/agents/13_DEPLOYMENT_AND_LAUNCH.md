# Prompt 13: Controlled Deployment and Launch

Apply the operating contract. Use the approved release-candidate report. Do not deploy unless the founder explicitly approves the exact environment, commit, migrations and release scope.

## Pre-deployment

1. Confirm approved commit and clean release diff.
2. Confirm production environment variables without printing values.
3. Confirm provider, GitHub, database, storage, n8n and observability health.
4. Review migrations for locks, data loss, rollback and compatibility.
5. Confirm backups and tested recovery point.
6. Confirm domain, TLS, security headers, rate limits and access policy.
7. Confirm kill switches for agent execution and external workflows.
8. Confirm usage and cost ceilings.
9. Confirm initial platform-owner organization contains private internal projects.
10. Confirm demonstration templates contain no real client data.

## Deployment

Deploy using the repository's approved pipeline. Apply migrations using the safest supported order. Capture deployment identifiers, timestamps and health results in audit and deployment records. Run smoke tests for login, workspace selection, Command, first vertical mission, approvals, artifacts, audit and tenant isolation.

## Rollback triggers

Immediately stop or roll back for authentication failure, cross-tenant exposure, corrupted data, unbounded agent execution, approval bypass, material secret exposure, repeated external actions or critical error-rate increase. Preserve evidence and open a War Room record.

## Launch monitoring

Monitor errors, latency, queue depth, provider failures, tool denials, mission success, verification failure, cost, webhook retries, audit writes and database health. Use alerts with actionable thresholds. Do not call the launch healthy from page uptime alone.

## Final report

Report release commit, environment, migrations, health checks, smoke tests, monitoring status, known limitations, rollback readiness and founder actions. State clearly whether the system is Live, Live with restrictions, Rolled back or Blocked.

## Final proof

The launch is successful only if a founder can create a governed mission, see the correct Moguls and agents, approve a plan, observe real isolated execution, receive independently verified artifacts, inspect cost and audit evidence, and retain authority over merge, deployment and external actions.

