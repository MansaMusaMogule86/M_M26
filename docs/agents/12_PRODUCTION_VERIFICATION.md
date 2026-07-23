# Prompt 12: Production Verification and Adversarial QA

Apply the operating contract. Freeze feature expansion and verify the complete product story. Do not fix failures by weakening tests or requirements.

## Required checks

1. Type checking
2. Linting
3. Unit tests
4. Integration tests
5. Production build
6. Authentication tests
7. Authorization and role tests
8. Cross-tenant isolation tests
9. Mission lifecycle and recovery tests
10. Approval bypass attempts
11. Agent tool-permission tests
12. Workspace escape and destructive-command tests
13. Route and API protection tests
14. Artifact access tests
15. n8n webhook authentication, replay and idempotency tests
16. Cost and usage limit tests
17. Audit integrity and secret-redaction tests
18. Mobile viewport and keyboard tests
19. Accessibility checks
20. Performance and bundle checks
21. Loading, empty and error states
22. Reduced-motion behavior
23. Provider outage, timeout and cancellation
24. Observability and alerting verification
25. Backup, restore and rollback rehearsal where safe

## Adversarial scenarios

Attempt forged organization IDs, stale approvals, replayed requests, direct API calls without visible buttons, role escalation, object ID guessing, file-path traversal, prompt injection through repository or CRM content, secret requests by agents, excessive-cost loops, duplicate webhooks and cross-project artifact access.

## Evidence

Produce a release-candidate report containing environment, commit, schema version, exact commands, results, failures, waivers, known risks, rollback instructions and go/no-go recommendation. A waiver must name the owner, risk, reason and expiry. Do not hide flaky tests.

## Exit gate

Return `GO` only when all critical and high-severity security failures are resolved, the vertical mission passes end to end, production build succeeds, tenant isolation is proven, approval bypass tests fail safely, rollback is documented and remaining risks are explicitly accepted. Otherwise return `NO-GO`.

