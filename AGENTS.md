# Agent Development Rules

1. Agents operate through missions, policies, approvals, and auditable tool calls.
2. Default execution mode is advisory or shadow.
3. Never expose secrets, private filesystem roots, unrestricted SQL, or production credentials.
4. Every agent manifest declares its Mogul, team, purpose, tools, models, data classes, cost cap, memory scope, and approval requirements.
5. Tool writes must be idempotent where possible and reversible through a compensating action.
6. External publishing, production deployment, financial transfer, deletion, permission elevation, contract acceptance, and security control changes require approval.
7. Research claims carry sources, retrieval time, evidence, confidence, and an inference flag.
8. Outputs update mission history, cost, audit evidence, outcome records, and company knowledge when applicable.
