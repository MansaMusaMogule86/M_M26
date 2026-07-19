# Schema Reference

The canonical schema is the ordered SQL under `supabase/migrations`.

## Domains

1. Identity and tenancy: `app_users`, `organizations`, `organization_members`, `companies`, `company_members`.
2. Portfolio: `projects`, `project_members`, `repositories`, `deployments`, Project Twin tables.
3. Workforce: `moguls`, `teams`, `agents`, `skills`, `agent_skills`, people and capacity tables.
4. Models and tools: `model_providers`, `model_routes`, `tools`, `tool_credentials`, `connectors`.
5. Runtime: `missions`, `mission_plans`, `mission_tasks`, `task_dependencies`, `agent_runs`.
6. Workflows: `workflows`, `workflow_versions`, `workflow_runs`, `workflow_step_runs`.
7. Governance: `policies`, `approvals`, `risks`, `contracts`, `contract_obligations`, `audit_events`.
8. Intelligence: `signals`, `recommendations`, `interventions`, `simulations`, `simulation_scenarios`, `web_audits`, `audit_findings`.
9. Memory: `knowledge_items`, `knowledge_links`, `outcomes`, `foundry_assets`, `foundry_versions`.
10. Business engines: CRM, growth, content, engineering, operations, finance, revenue, workforce, usage, and notifications.

Every tenant-owned table carries `organization_id` and receives Row Level Security through migration `0007_rls_policies.sql`. Audit events are append-only and hash chained. Views use invoker security.
