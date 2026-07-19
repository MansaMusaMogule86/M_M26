# Compromised Agent Runbook

1. Pause the agent and revoke tokens.
2. Freeze related workflows and pending writes.
3. Review audit events, tool calls, model requests, and data accessed.
4. Rotate affected credentials.
5. Restore modified assets from verified versions.
6. Patch policy or tool scope that allowed the incident.
7. Re-enable only in shadow mode after review.
