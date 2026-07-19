create table missions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  owner_user_id uuid not null references app_users(id),
  title text,
  intent_text text not null,
  status mission_status not null default 'draft',
  execution_mode execution_mode not null default 'advisory',
  requested_moguls jsonb not null default '[]',
  context jsonb not null default '{}',
  max_cost_usd numeric(12,4) not null default 10,
  actual_cost_usd numeric(12,4) not null default 0,
  deadline_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table agent_runs add constraint agent_runs_mission_fk foreign key (mission_id) references missions(id) on delete set null;

create table mission_plans (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_id uuid not null references missions(id) on delete cascade,
  version integer not null default 1,
  planner_agent_id uuid references agents(id),
  rationale text not null default '',
  assumptions jsonb not null default '[]',
  missing_data jsonb not null default '[]',
  plan jsonb not null,
  estimated_cost_usd numeric(12,4) not null default 0,
  estimated_duration_seconds integer,
  created_at timestamptz not null default now(),
  unique (mission_id, version)
);

create table mission_moguls (
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_id uuid not null references missions(id) on delete cascade,
  mogul_id uuid not null references moguls(id) on delete restrict,
  role text not null default 'participant',
  assessment jsonb not null default '{}',
  confidence numeric(5,4) check (confidence between 0 and 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (mission_id, mogul_id)
);

create table mission_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_id uuid not null references missions(id) on delete cascade,
  parent_task_id uuid references mission_tasks(id) on delete set null,
  owner_mogul_id uuid references moguls(id),
  assigned_team_id uuid references teams(id),
  assigned_agent_id uuid references agents(id),
  title text not null,
  description text not null default '',
  status task_status not null default 'queued',
  risk_level risk_level not null default 'medium',
  data_classification data_classification not null default 'internal',
  requires_approval boolean not null default false,
  action_key text,
  input jsonb not null default '{}',
  output jsonb not null default '{}',
  error jsonb not null default '{}',
  estimated_cost_usd numeric(12,4) not null default 0,
  actual_cost_usd numeric(12,4) not null default 0,
  attempt_count integer not null default 0,
  max_attempts integer not null default 3,
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table agent_runs add constraint agent_runs_task_fk foreign key (task_id) references mission_tasks(id) on delete set null;

create table task_dependencies (
  organization_id uuid not null references organizations(id) on delete cascade,
  task_id uuid not null references mission_tasks(id) on delete cascade,
  depends_on_task_id uuid not null references mission_tasks(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, depends_on_task_id),
  check (task_id <> depends_on_task_id)
);

create table workflows (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  owner_mogul_id uuid references moguls(id),
  name text not null,
  slug citext not null,
  description text not null default '',
  status text not null default 'draft',
  current_version integer not null default 1,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table workflow_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  workflow_id uuid not null references workflows(id) on delete cascade,
  version integer not null,
  trigger_definition jsonb not null default '{}',
  dag_definition jsonb not null,
  input_schema jsonb not null default '{}',
  output_schema jsonb not null default '{}',
  published boolean not null default false,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  unique (workflow_id, version)
);

create table workflow_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  workflow_id uuid not null references workflows(id) on delete restrict,
  workflow_version_id uuid not null references workflow_versions(id) on delete restrict,
  mission_id uuid references missions(id) on delete set null,
  status workflow_run_status not null default 'queued',
  input jsonb not null default '{}',
  output jsonb not null default '{}',
  error jsonb not null default '{}',
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table workflow_step_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  workflow_run_id uuid not null references workflow_runs(id) on delete cascade,
  step_key text not null,
  step_type text not null,
  status task_status not null default 'queued',
  attempt integer not null default 0,
  input jsonb not null default '{}',
  output jsonb not null default '{}',
  error jsonb not null default '{}',
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workflow_run_id, step_key, attempt)
);

create table policies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  name text not null,
  description text not null,
  action_pattern text not null,
  effect policy_effect not null,
  risk_levels risk_level[] not null default '{}',
  data_classifications data_classification[] not null default '{}',
  max_cost_usd numeric(12,4),
  conditions jsonb not null default '{}',
  priority integer not null default 100,
  enabled boolean not null default true,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table approvals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_id uuid references missions(id) on delete cascade,
  task_id uuid references mission_tasks(id) on delete cascade,
  workflow_run_id uuid references workflow_runs(id) on delete cascade,
  action text not null,
  state approval_state not null default 'pending',
  requested_by_type actor_type not null,
  requested_by_id text not null,
  required_role text not null,
  reason text not null,
  payload jsonb not null default '{}',
  decided_by uuid references app_users(id),
  decision_reason text,
  expires_at timestamptz,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  actor_type actor_type not null,
  actor_id text not null,
  action text not null,
  reason text,
  entity_type text,
  entity_id uuid,
  mission_id uuid references missions(id) on delete set null,
  task_id uuid references mission_tasks(id) on delete set null,
  model_provider text,
  model_name text,
  tool_key text,
  input_refs jsonb not null default '{}',
  result jsonb not null default '{}',
  cost_usd numeric(12,6) not null default 0,
  approval_id uuid references approvals(id) on delete set null,
  previous_hash text,
  event_hash text not null,
  created_at timestamptz not null default now()
);

create or replace function app.hash_audit_event() returns trigger
language plpgsql as $$
declare previous text;
begin
  select event_hash into previous
  from audit_events
  where organization_id = new.organization_id
  order by created_at desc, id desc
  limit 1;
  new.previous_hash = previous;
  new.event_hash = encode(digest(
    coalesce(previous,'') || new.organization_id::text || new.actor_type::text || new.actor_id || new.action ||
    coalesce(new.reason,'') || coalesce(new.entity_type,'') || coalesce(new.entity_id::text,'') ||
    new.input_refs::text || new.result::text || new.cost_usd::text || new.created_at::text,
    'sha256'
  ), 'hex');
  return new;
end;
$$;

create trigger audit_events_hash before insert on audit_events
for each row execute function app.hash_audit_event();

create or replace function app.prevent_audit_mutation() returns trigger
language plpgsql as $$
begin
  raise exception 'audit_events is append-only';
end;
$$;

create trigger audit_events_no_update before update or delete on audit_events
for each row execute function app.prevent_audit_mutation();
