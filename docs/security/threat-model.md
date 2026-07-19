# Threat Model

Primary threats include prompt injection, SSRF, cross-tenant access, secret leakage, destructive tool use, model
provider data egress, supply-chain compromise, malicious MCP servers, excessive spending, audit tampering, and
unverified AI claims.

Controls include Row Level Security, scoped service identities, default-deny policies, model and tool allowlists,
private networking, authenticated gateways, browser target validation, request limits, approval gates, append-only
audit records, cost ceilings, output verification, and secret scanning.
