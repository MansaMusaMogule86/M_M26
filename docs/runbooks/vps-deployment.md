# VPS Deployment Runbook

Use Ubuntu 24.04 LTS or a newer supported LTS release. Keep database, Redis, MinIO, worker services, Ollama, and MCP
private. Expose only the web application, public API, and status surface through TLS. Use Tailscale or WireGuard for
administration. Enable daily backups, server snapshots, firewall rules, fail2ban, log rotation, monitoring, and
alerting before onboarding customer data.
