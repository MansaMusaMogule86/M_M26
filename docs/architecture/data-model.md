# Data Model

The canonical schema is under `supabase/migrations`.

Core domains include tenancy, portfolio, Company Twin, Project Twin, Moguls, teams, agents, model providers,
model routes, tools, connectors, missions, tasks, workflows, approvals, audit events, signals, simulations,
recommendations, interventions, outcomes, Knowledge Vault, Moguls Foundry, CRM, engineering, content, operations,
finance, governance, people, skills, usage, and cost attribution.

Every domain table carries `organization_id`. Row Level Security uses `app.can_access_org` and defaults to denial.
The `audit_events` table is append-only and hash chained. Database owners can still bypass database controls, so
infrastructure access must also be restricted and monitored.
