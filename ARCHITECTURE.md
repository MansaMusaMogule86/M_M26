# Architecture

The runtime is split into four layers.

1. Product layer: Next.js web application and Mansa Command.
2. Data layer: PostgreSQL, Row Level Security, pgvector, object storage, and Knowledge Vault.
3. Execution layer: mission orchestrator, BullMQ workers, browser worker, MCP gateway, policy engine, and audit.
4. Model layer: vendor-neutral Model Fabric across OpenAI, Anthropic, Gemini, OpenRouter, and private Ollama.

Read `docs/architecture/system-overview.md` for the complete flow.
