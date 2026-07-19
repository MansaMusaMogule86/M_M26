# Quick Start

## Requirements

1. Node.js 20.9 or newer
2. Corepack
3. Docker Engine and Docker Compose
4. A Supabase project for hosted environments, or the included local PostgreSQL service
5. At least one configured model provider

## Local Setup

```bash
cp .env.example .env
corepack enable
corepack prepare pnpm@11.15.0 --activate
pnpm install
docker compose up -d postgres redis minio minio-init otel-collector prometheus grafana
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Open:

```text
Web:          http://localhost:3000
Orchestrator: http://localhost:4000/health
MCP:          http://localhost:4100/health
Browser:      http://localhost:4200/health
Ollama proxy: http://localhost:4300/health
Research:      http://localhost:4400/health
Scheduler:     http://localhost:4500/health
Webhooks:      http://localhost:4600/health
Notifications: http://localhost:4700/health
Grafana:      http://localhost:3001
Prometheus:   http://localhost:9090
MinIO:        http://localhost:9001
```

## First Mission

```bash
curl -X POST http://localhost:4000/v1/missions   -H 'content-type: application/json'   -H 'x-organization-id: 00000000-0000-0000-0000-000000000001'   -H 'x-user-id: 00000000-0000-0000-0000-000000000001'   -d '{
    "companyId": "00000000-0000-0000-0000-000000000101",
    "intent": "Audit MOGULS OS and create a prioritized remediation plan.",
    "executionMode": "shadow"
  }'
```

## Production Warning

Do not expose PostgreSQL, Redis, MinIO, Ollama, worker dashboards, or internal MCP endpoints to the public internet.
Use private networking and scoped service tokens.


See `LOCKFILE_NOTICE.md` before the first dependency installation.
