# Route Inventory — MOGULS OS (Phase 1)

Classification legend: **working** · **partial** · **placeholder** · **demo** · **blocked** · **missing**

## API routes (real server surfaces)

| Route                          | Method | Status      | Notes                                                                         |
| ------------------------------ | ------ | ----------- | ----------------------------------------------------------------------------- |
| `/api/missions`                | POST   | **working** | Forwards to orchestrator `/v1/missions` with org/user headers. Verified live. |
| `/api/approvals/[id]/decision` | POST   | **working** | Proxies approval decision.                                                    |
| `/api/events/[missionId]`      | GET    | **working** | Returns mission events.                                                       |
| `/api/health`                  | GET    | **working** | Liveness probe.                                                               |

## Orchestrator routes (`:4000`, Fastify)

`/health`, `/metrics`, `POST /v1/missions`, `GET /v1/missions`, `GET /v1/missions/:id`, `GET /v1/missions/:id/events`, `GET /v1/projects`, `GET /v1/moguls`, `GET /v1/agents`, `GET /v1/approvals`, `POST /v1/approvals/:id/decision`, `GET /v1/summary` — **all working** (typecheck + live health 200).

## Web pages (Next.js App Router)

- **working**: `/command` (3-rail Mission Control — the alpha centerpiece), `/empire`, `/empire/projects`, `/empire/projects/new`, `/empire/projects/[id]`, `/moguls`, `/moguls/[slug]`, `/council`, `/council/[mogul]`, `/workflows`, `/approvals`, `/integrations`, `/settings`, `/memory`, `/knowledge`, `/governance`, `/analytics`, `/revenue`, `/workforce/agents`, `/workforce/models`, `/build/foundry`, `/build/projects`, `/lab/graph`, `/command/*` (portfolio, pulse, rivals, war-room, stability, expansion, company-twin, project-twins, council, audit), `/agents`, `/page` (landing).
- **classification**: Most secondary pages exist as **partial/placeholder** scaffolds (no real data binding described; many read from `/lib/orchestrator` which returns `null` when backend offline → graceful empty states). The Command Intelligence surfaces are the only fully-wired vertical (page.tsx + 3 rails + composer).
- **missing**: Authentication/login pages, session handling (no `signIn`/cookies/session found).

## Ownership

Single active owner for Phase work: Architecture & Integration Lead (this execution). Per-file ownership table in `FILE_OWNERSHIP.md`.
