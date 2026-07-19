# Database Recovery Runbook

1. Declare incident and freeze writes.
2. Identify recovery point and affected tenants.
3. Restore into an isolated environment first.
4. Run schema, RLS, row-count, and audit-chain checks.
5. Obtain Gbara and owner approval before traffic cutover.
6. Rotate credentials exposed during the incident.
7. Record evidence, timeline, and outcome in Gbara Ledger.
