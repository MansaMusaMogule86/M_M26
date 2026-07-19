-- Updated-at triggers are added automatically to every table that has an updated_at column.
do $$
declare r record;
begin
  for r in
    select distinct table_name
    from information_schema.columns
    where table_schema = 'public' and column_name = 'updated_at'
  loop
    execute format('drop trigger if exists set_updated_at on public.%I', r.table_name);
    execute format('create trigger set_updated_at before update on public.%I for each row execute function app.set_updated_at()', r.table_name);
  end loop;
end $$;

create index companies_org_status_idx on companies(organization_id, status);
create index projects_org_status_idx on projects(organization_id, status);
create index projects_company_idx on projects(company_id);
create index company_metrics_lookup_idx on company_metrics(company_id, metric_key, freshness_at desc);
create index company_twin_nodes_lookup_idx on company_twin_nodes(company_id, node_type);
create index project_twin_nodes_lookup_idx on project_twin_nodes(project_id, node_type);
create index missions_org_status_idx on missions(organization_id, status, created_at desc);
create index missions_company_idx on missions(company_id, created_at desc);
create index mission_tasks_status_idx on mission_tasks(mission_id, status);
create index approvals_pending_idx on approvals(organization_id, state, created_at desc);
create index agent_runs_agent_idx on agent_runs(agent_id, created_at desc);
create index audit_events_org_time_idx on audit_events(organization_id, created_at desc);
create index signals_company_time_idx on signals(company_id, created_at desc);
create index recommendations_mission_idx on recommendations(mission_id);
create index knowledge_items_owner_idx on knowledge_items(organization_id, company_id, project_id, item_type);
-- HNSW embedding index intentionally deferred: pgvector cannot index a dimension-less
-- vector column. Add it with a pinned dimension once embeddings are configured, e.g.
--   alter table knowledge_items alter column embedding type vector(1536);
--   create index knowledge_items_embedding_idx on knowledge_items using hnsw (embedding vector_cosine_ops) where embedding is not null;
create index contacts_email_idx on contacts(organization_id, email);
create index opportunities_stage_idx on opportunities(organization_id, stage, expected_close_date);
create index repositories_project_idx on repositories(project_id);
create index engineering_issues_project_status_idx on engineering_issues(project_id, status, severity);
create index deployments_project_time_idx on deployments(project_id, created_at desc);
create index invoices_status_due_idx on invoices(organization_id, status, due_at);
create index cost_events_mission_idx on cost_events(mission_id, occurred_at desc);
create index usage_events_mission_idx on usage_events(mission_id, occurred_at desc);
create index risks_open_idx on risks(organization_id, status, severity);
create index web_audits_company_idx on web_audits(company_id, created_at desc);

create or replace view portfolio_overview as
select
  p.organization_id,
  p.id as project_id,
  p.name as project_name,
  p.asset_type,
  p.status,
  p.contract_value,
  p.revenue_received,
  p.outstanding_amount,
  p.monthly_cost,
  c.id as company_id,
  c.name as company_name,
  count(distinct m.id) filter (where m.status in ('planning','approved','running','blocked')) as active_missions,
  count(distinct r.id) filter (where r.status = 'open') as open_risks
from projects p
left join companies c on c.id = p.company_id
left join missions m on m.project_id = p.id
left join risks r on r.project_id = p.id
group by p.organization_id, p.id, c.id;

create or replace view mission_control_summary as
select
  organization_id,
  count(*) filter (where status = 'running') as running_missions,
  count(*) filter (where status = 'blocked') as blocked_missions,
  count(*) filter (where status = 'awaiting_approval') as awaiting_approval,
  coalesce(sum(actual_cost_usd), 0) as total_mission_cost,
  max(updated_at) as last_activity_at
from missions
group by organization_id;
