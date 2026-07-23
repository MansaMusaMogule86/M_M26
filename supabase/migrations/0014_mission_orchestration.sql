-- Phase 5: Mission Orchestration Foundation
-- Adds mission definitions, execution tracking, task dependencies, and approval workflow

-- Missions table (definitions)
create table if not exists missions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  created_by uuid not null references app_users(id) on delete restrict,
  name text not null,
  description text,
  tasks jsonb not null, -- Array of TaskDefinition objects
  total_budget_usd numeric(12,2) not null,
  estimated_duration_seconds integer,
  success_criteria jsonb,
  failure_criteria jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Mission executions table (instances)
create table if not exists mission_executions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_id uuid not null references missions(id) on delete restrict,
  created_by uuid not null references app_users(id) on delete restrict,
  status text not null check (status in ('draft', 'active', 'paused', 'completed', 'failed', 'cancelled')) default 'active',
  started_at timestamptz,
  completed_at timestamptz,
  total_cost_usd numeric(12,6) not null default 0,
  total_runtime_seconds integer default 0,
  success boolean,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Task executions table (individual task runs)
create table if not exists task_executions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_execution_id uuid not null references mission_executions(id) on delete cascade,
  task_id text not null, -- Reference to task within mission definition
  agent_id uuid references agents(id) on delete set null,
  agent_session_id uuid references execution_sessions(id) on delete set null,
  status text not null check (status in ('pending', 'approved', 'running', 'success', 'failed', 'skipped', 'blocked')) default 'pending',
  cost_usd numeric(12,6) not null default 0,
  output jsonb,
  error text,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Task dependencies (tracking which tasks depend on which)
create table if not exists task_dependencies (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references missions(id) on delete cascade,
  task_id text not null,
  depends_on_task_id text not null,
  condition text not null check (condition in ('success', 'failure', 'always')) default 'success',
  created_at timestamptz not null default now()
);

-- Approval requests table (workflow gates)
create table if not exists approval_requests (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_execution_id uuid not null references mission_executions(id) on delete cascade,
  task_execution_id uuid references task_executions(id) on delete set null,
  status text not null check (status in ('pending', 'approved', 'rejected', 'expired')) default 'pending',
  requested_from uuid[] not null, -- Array of user IDs who need to approve
  approved_by uuid references app_users(id) on delete set null,
  approved_at timestamptz,
  rejected_reason text,
  expires_at timestamptz not null, -- 24 hours from creation
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_missions_org_id on missions(organization_id);
create index if not exists idx_missions_created_by on missions(created_by);
create index if not exists idx_mission_executions_org_id on mission_executions(organization_id);
create index if not exists idx_mission_executions_mission_id on mission_executions(mission_id);
create index if not exists idx_mission_executions_status on mission_executions(status);
create index if not exists idx_task_executions_org_id on task_executions(organization_id);
create index if not exists idx_task_executions_mission_exec_id on task_executions(mission_execution_id);
create index if not exists idx_task_executions_status on task_executions(status);
create index if not exists idx_task_executions_task_id on task_executions(task_id);
create index if not exists idx_task_dependencies_mission_id on task_dependencies(mission_id);
create index if not exists idx_task_dependencies_task_id on task_dependencies(task_id);
create index if not exists idx_approval_requests_org_id on approval_requests(organization_id);
create index if not exists idx_approval_requests_mission_exec_id on approval_requests(mission_execution_id);
create index if not exists idx_approval_requests_status on approval_requests(status);
create index if not exists idx_approval_requests_requested_from on approval_requests using gin(requested_from);

-- Enable RLS on mission tables
alter table missions enable row level security;
alter table mission_executions enable row level security;
alter table task_executions enable row level security;
alter table task_dependencies enable row level security;
alter table approval_requests enable row level security;

-- RLS Policies: missions (org-scoped)
create policy missions_select on missions
  for select
  using (app.can_access_org(organization_id));

create policy missions_insert on missions
  for insert
  with check (app.can_access_org(organization_id));

create policy missions_update on missions
  for update
  using (app.can_access_org(organization_id))
  with check (app.can_access_org(organization_id));

create policy missions_delete on missions
  for delete
  using (app.can_access_org(organization_id));

-- RLS Policies: mission_executions (org-scoped)
create policy mission_executions_select on mission_executions
  for select
  using (app.can_access_org(organization_id));

create policy mission_executions_insert on mission_executions
  for insert
  with check (app.can_access_org(organization_id));

create policy mission_executions_update on mission_executions
  for update
  using (app.can_access_org(organization_id))
  with check (app.can_access_org(organization_id));

-- RLS Policies: task_executions (org-scoped)
create policy task_executions_select on task_executions
  for select
  using (app.can_access_org(organization_id));

create policy task_executions_insert on task_executions
  for insert
  with check (app.can_access_org(organization_id));

create policy task_executions_update on task_executions
  for update
  using (app.can_access_org(organization_id))
  with check (app.can_access_org(organization_id));

-- RLS Policies: task_dependencies (org-scoped via mission)
create policy task_dependencies_select on task_dependencies
  for select
  using (
    exists (
      select 1 from missions m
      where m.id = task_dependencies.mission_id
      and app.can_access_org(m.organization_id)
    )
  );

create policy task_dependencies_insert on task_dependencies
  for insert
  with check (
    exists (
      select 1 from missions m
      where m.id = mission_id
      and app.can_access_org(m.organization_id)
    )
  );

-- RLS Policies: approval_requests (org-scoped, visible to approvers)
create policy approval_requests_select on approval_requests
  for select
  using (
    app.can_access_org(organization_id) or
    auth.uid() = any(requested_from)
  );

create policy approval_requests_insert on approval_requests
  for insert
  with check (app.can_access_org(organization_id));

create policy approval_requests_update on approval_requests
  for update
  using (
    (app.can_access_org(organization_id) or auth.uid() = any(requested_from))
  )
  with check (
    (app.can_access_org(organization_id) or auth.uid() = any(requested_from))
  );

-- View for mission execution progress
create or replace view mission_execution_progress as
select
  me.id as mission_execution_id,
  me.organization_id,
  me.mission_id,
  me.status,
  count(*) filter (where te.status = 'success') as completed_tasks,
  count(*) filter (where te.status = 'failed') as failed_tasks,
  count(*) filter (where te.status = 'skipped') as skipped_tasks,
  count(*) filter (where ar.status = 'pending') as pending_approval_count,
  count(*) as total_tasks,
  round(
    100.0 * count(*) filter (where te.status in ('success', 'failed', 'skipped')) / nullif(count(*), 0)
  )::integer as overall_progress_percent,
  me.total_cost_usd,
  me.total_runtime_seconds,
  me.started_at,
  me.completed_at,
  me.created_at
from mission_executions me
left join task_executions te on te.mission_execution_id = me.id
left join approval_requests ar on ar.mission_execution_id = me.id and ar.status = 'pending'
group by me.id, me.organization_id, me.mission_id, me.status, me.total_cost_usd, me.total_runtime_seconds, me.started_at, me.completed_at, me.created_at;

-- Trigger to update mission_executions updated_at
create or replace function update_mission_executions_timestamp()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger mission_executions_updated_at
  before update on mission_executions
  for each row
  execute function update_mission_executions_timestamp();

-- Trigger to update task_executions updated_at
create or replace function update_task_executions_timestamp()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger task_executions_updated_at
  before update on task_executions
  for each row
  execute function update_task_executions_timestamp();

-- Trigger to update approval_requests updated_at
create or replace function update_approval_requests_timestamp()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger approval_requests_updated_at
  before update on approval_requests
  for each row
  execute function update_approval_requests_timestamp();

-- Trigger to auto-expire approval requests after 24 hours
create or replace function expire_approval_requests()
returns void as $$
begin
  update approval_requests
  set status = 'expired'
  where status = 'pending' and expires_at < now();
end;
$$ language plpgsql;
