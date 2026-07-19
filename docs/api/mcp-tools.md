# Internal MOGULS MCP Tools

The internal gateway includes company, project, mission, approval, agent, knowledge, and outcome operations. Every call requires tenant context and is still subject to database RLS and application policy. HTTP transport requires a bearer token. Stdio transport is intended for trusted local clients.

Initial tools include:

1. `list_companies`
2. `get_company_twin`
3. `list_projects`
4. `get_project_twin`
5. `create_mission`
6. `get_mission`
7. `list_pending_approvals`
8. `list_agents`
9. `search_knowledge`
10. `record_outcome`
