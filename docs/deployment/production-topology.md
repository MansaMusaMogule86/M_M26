# Production Topology

Use a hybrid topology.

1. Web: Next.js on Vercel or a hardened container platform.
2. Data: Managed Supabase/PostgreSQL with backups, PITR, Row Level Security, and restricted service credentials.
3. Execution: Private Ubuntu VPS or container cluster for orchestrator, workers, browser workers, MCP gateway, scheduler, and monitoring.
4. Models: Managed model APIs plus a private Ollama gateway on a separate GPU host when usage economics justify it.
5. Private networking: Tailscale or WireGuard between operators, workers, databases, MCP servers, and Ollama.
6. Public exposure: only the web application, public API, and status endpoint.
