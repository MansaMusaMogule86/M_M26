# Repository Map — MOGULS OS (Phase 1 Audit)

Generated: 2026-07-20 · Branch: `foundation/boot-system` · Alpha tag: `alpha/supabase-wired`

## Structure

- `apps/web` — Next.js 16 command interface (Turbopack). Pages + 4 API routes.
- `apps/orchestrator` — Fastify API (:4000). Missions, approvals, summary, projects, moguls, agents.
- `apps/worker` — BullMQ worker consuming `moguls-missions` (plan-mission jobs).
- `apps/mcp-gateway` — Internal MCP gateway (:4100).
- `apps/cli` — CLI foundation.
- `packages/*` — 28 packages: shared-types, database (pg Pool + RLS tenant context), model-fabric, agent-runtime, workflow-engine, permissions, observability, ui, config, 8 Mogul domain engines, company-twin, audit-engine, knowledge, foundry, tool-registry, connectors, crypto, storage, research, notifications.
- `services/*` — browser-worker, ollama-gateway, research-worker, scheduler, webhook-gateway, notification-worker.
- `supabase/migrations` — 10 SQL migrations (extensions, portfolio, workforce, missions, intelligence, domain engines, RLS, indexes, hardening, mission_events).
- `infrastructure/` — Docker Compose, Nginx, monitoring, VPS scripts.

## Infra wiring (verified working)

- Postgres → **Supabase project `gbppwmmutbisimxavgfw`** (replaces local Postgres). `DATABASE_URL` points at `db.gbppwmmutbisimxavgfw.supabase.co:5432`.
- Redis → **local Docker container `moguls-redis`** (BullMQ backend). `REDIS_URL=redis://localhost:6379`.
- Auth keys: `NEXT_PUBLIC_SUPABASE_URL` + publishable (anon) + service-role keys set in `.env` (gitignored).

## Verification status (Phase 1)

- `pnpm typecheck` → 47/47 packages pass.
- `validate-repository.py` → pass (327k files).
- Live round-trip proven: POST `/api/missions` → Supabase row created → Redis queue → worker job completed → mission advanced `draft→awaiting_approval` → 4 events written.
- `.env` confirmed gitignored (no secret committed).
