# MOGULS OS

MOGULS OS is the operating system for AI companies. It connects ventures, client projects, repositories, models,
agents, tools, workflows, institutional memory, costs, revenue, approvals, and verified outcomes through eight
founding Moguls.

## Founding Moguls

| Mogul   | Domain                                                    |
| ------- | --------------------------------------------------------- |
| Musa    | Strategy and alignment                                    |
| Kankou  | Growth, sales, acquisition, and partnerships              |
| Sankore | Product, engineering, architecture, QA, and deployment    |
| Griot   | Brand, content, narrative, and public relations           |
| Dendi   | Operations, delivery, process, and automation             |
| Niani   | Finance, revenue, runway, pricing, and capital allocation |
| Gbara   | Governance, legal, security, compliance, and IP           |
| Segou   | Humans, AI workforce, skills, capacity, and culture       |

## Repository Structure

The repository is a TypeScript monorepo with a Next.js command interface, mission orchestrator, queue workers,
MCP gateway, browser worker, Ollama gateway, shared runtime packages, a complete PostgreSQL schema, infrastructure
configuration, agent manifests, model routing policies, workflow templates, and operational documentation.

Read `QUICKSTART.md` first. The complete file list is in `TREE.txt` and every file checksum is in
`MANIFEST.sha256`.

## Truth Boundary

This repository is a production-oriented foundation, not a finished autonomous company. External credentials,
provider accounts, customer data, deployment targets, and production policies must be configured before live use.
No simulated metric may be represented as live.

## Expanded Native Engines

The repository includes native foundations for all eight Moguls: `strategy-engine`, `crm`, `build-engine`, `content-engine`, `operations-engine`, `finance-engine`, `governance-engine`, and `workforce-engine`. It also includes Company Twin, audit, knowledge, Foundry, tool registry, connectors, encryption, storage, research, notifications, and canonical Mogul definitions.

## Validation

```bash
python3 scripts/validate-repository.py
python3 scripts/generate-manifest.py
```

`COMPLETENESS_CHECKLIST.md` distinguishes what is included from what still requires credentials, external accounts, production policy, and implementation work.

## Repository Map

```text
apps/             Web, orchestrator, worker, MCP gateway, and CLI
packages/         Runtime, data, model, policy, UI, and eight native Mogul engines
services/         Browser, Ollama, research, scheduler, webhook, and notification services
supabase/         Complete PostgreSQL schema, RLS, seed, views, and tests
config/           Moguls, teams, agents, models, policies, workflows, MCP, and portfolio
infrastructure/   Docker, Compose, Nginx, monitoring, VPS scripts, systemd, and private networking
docs/             PRD, architecture, security, API, integrations, deployment, ADRs, and runbooks
examples/         Mission, website scan, and model routing requests
```
