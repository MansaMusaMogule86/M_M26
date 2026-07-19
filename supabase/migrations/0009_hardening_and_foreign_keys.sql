-- Deferred foreign keys where referenced mission tables are created after agent_runs.
alter table agent_runs
  add constraint agent_runs_mission_fk foreign key (mission_id) references missions(id) on delete set null,
  add constraint agent_runs_task_fk foreign key (task_id) references mission_tasks(id) on delete set null;

-- Ensure cross-tenant references cannot silently drift.
create index if not exists agent_runs_mission_idx on agent_runs(organization_id, mission_id, created_at desc);
create index if not exists workflows_org_status_idx on workflows(organization_id, status);
create index if not exists workflow_runs_status_idx on workflow_runs(organization_id, status, created_at desc);
create index if not exists contacts_company_idx on contacts(organization_id, company_id);
create index if not exists revenue_events_project_idx on revenue_events(organization_id, project_id, occurred_at desc);
create index if not exists expenses_project_idx on expenses(organization_id, project_id, occurred_at desc);
create index if not exists foundry_assets_org_type_idx on foundry_assets(organization_id, asset_type, status);
create index if not exists notifications_unread_idx on notifications(organization_id, user_id, created_at desc) where read_at is null;

-- Views must obey invoker RLS rather than running with the view owner's privileges.
alter view portfolio_overview set (security_invoker = true);
alter view mission_control_summary set (security_invoker = true);
