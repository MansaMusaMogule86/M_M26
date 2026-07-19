# Private Network

Install Tailscale or WireGuard on the execution VPS, database administration host, operators, and private Ollama host. Do not publish Redis, PostgreSQL, MinIO, Grafana, workers, internal MCP, or Ollama to the public internet. Apply ACLs by service identity rather than trusting every device on the private network.
