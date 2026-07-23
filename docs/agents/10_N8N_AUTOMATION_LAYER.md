# Prompt 10: Governed n8n Automation Layer

Apply the operating contract. Integrate n8n as a separate deterministic automation service. Do not import hundreds of community workflows into the MOGULS OS backend.

## Architectural boundary

MOGULS OS decides whether an approved workflow may run, supplies scoped inputs, records approval and audit, and verifies the result. n8n performs the deterministic integration sequence and returns a signed or authenticated result. The CRM Automation Agent may recommend and parameterize an allowed workflow but cannot bypass workflow policy.

## Workflow registry

Create a tenant-aware registry containing workflow identifier, name, purpose, owner, version, status, input/output schema, required integrations, required permissions, approval policy, idempotency strategy, retry policy, timeout, cost class, verification handler and last health result.

Start with no more than 10 to 20 curated workflows. Prioritize genuinely needed actions such as CRM contact updates, opportunity updates, internal notifications, approved follow-ups, reporting and synchronization.

## Security

1. Store tenant credentials outside workflow definitions.
2. Validate webhook authentication and prevent replay.
3. Never accept arbitrary workflow IDs from the browser.
4. Validate all inputs and outputs.
5. Use idempotency keys for externally visible actions.
6. Bound retries to prevent duplicate messages or records.
7. Redact credentials and sensitive payloads from audit views.
8. Require explicit approval for external communications, deletion, finance and high-impact updates.
9. Record workflow version and correlation identifier.
10. Verify the destination system after execution when possible.

## Community workflow intake

For any imported workflow, inspect license, maintained nodes, credential access, custom code, webhooks, data destinations, destructive actions, retry behavior and verification. Reject unsafe or irrelevant templates. Never represent an imported template as production-ready before review and tests.

## Exit gate

The phase passes when at least one curated workflow executes from an approved mission, returns a verifiable result, is idempotent, tenant-safe and audited, and failure states remain truthful.

