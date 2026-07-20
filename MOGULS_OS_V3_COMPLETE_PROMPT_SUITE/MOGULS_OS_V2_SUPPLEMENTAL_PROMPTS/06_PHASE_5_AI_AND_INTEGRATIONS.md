# Phase 5: AI Runtime and Integrations

## Objective

Connect real providers and tools through secure server side adapters with health, routing, usage and failure visibility.

## Model providers

OpenAI, Anthropic, Gemini, OpenRouter and Ollama.

## Tool integrations

GitHub, Linear, Slack, Google Drive, Figma, Supabase, Vercel, Cloudflare, Stripe, HubSpot, n8n and compliant MCP servers.

## Every adapter declares

1. Authentication method
2. Required scopes
3. Input and output schemas
4. Side effects
5. Privacy classification
6. Cost unit
7. Rate limits
8. Retry policy
9. Idempotency behavior
10. Egress domains
11. Health check
12. Normalized errors

## Routing

Route by capability, quality floor, cost ceiling, latency requirement, privacy zone, provider health and local availability.

## Ollama

Keep `OLLAMA_BASE_URL` server side. Support health, model discovery, streaming, timeouts, availability validation, private routing, normalized errors and explicit cloud fallback policy.

## Acceptance

1. Disconnected providers display `Not configured`.
2. Connected status requires a successful health check.
3. Provider keys never enter client bundles.
4. Every call records provider, model, latency, tokens and cost when available.
5. Fallback events appear in the execution stream.
6. Privacy restricted missions cannot route to forbidden providers.
