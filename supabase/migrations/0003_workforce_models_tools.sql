create table moguls (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  slug citext not null,
  name text not null,
  role text not null,
  purpose text not null,
  status agent_status not null default 'active',
  native_modules jsonb not null default '[]',
  success_metrics jsonb not null default '[]',
  configuration jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table teams (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mogul_id uuid not null references moguls(id) on delete cascade,
  name text not null,
  purpose text not null,
  status agent_status not null default 'active',
  configuration jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (mogul_id, name)
);

create table agents (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  mogul_id uuid not null references moguls(id) on delete cascade,
  agent_key text not null,
  name text not null,
  agent_type text not null,
  purpose text not null,
  status agent_status not null default 'active',
  memory_scope text not null default 'team',
  data_classifications data_classification[] not null default array['public','internal']::data_classification[],
  permissions jsonb not null default '[]',
  allowed_models jsonb not null default '[]',
  allowed_tools jsonb not null default '[]',
  approval_required_for jsonb not null default '[]',
  cost_limit_usd_per_run numeric(12,4) not null default 1,
  kpis jsonb not null default '[]',
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, agent_key)
);

create table skills (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  skill_key text not null,
  name text not null,
  version text not null default '1.0.0',
  description text not null,
  input_schema jsonb not null default '{}',
  output_schema jsonb not null default '{}',
  side_effects jsonb not null default '[]',
  permissions_required jsonb not null default '[]',
  estimated_cost jsonb not null default '{}',
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, skill_key, version)
);

create table agent_skills (
  organization_id uuid not null references organizations(id) on delete cascade,
  agent_id uuid not null references agents(id) on delete cascade,
  skill_id uuid not null references skills(id) on delete cascade,
  proficiency numeric(5,4) not null default 0.5 check (proficiency between 0 and 1),
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  primary key (agent_id, skill_id)
);

create table model_providers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  provider_key text not null,
  display_name text not null,
  status integration_status not null default 'disconnected',
  base_url text,
  credential_ref text,
  supports_regulated_data boolean not null default false,
  configuration jsonb not null default '{}',
  health jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider_key)
);

create table model_routes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  priority integer not null default 100,
  task_types text[] not null default array['*'],
  quality_levels text[] not null default array['balanced'],
  data_classifications data_classification[] not null default array['public','internal']::data_classification[],
  provider_chain jsonb not null,
  max_cost_usd numeric(12,4),
  max_latency_ms integer,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table tools (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  tool_key text not null,
  name text not null,
  description text not null,
  transport text not null,
  endpoint text,
  input_schema jsonb not null default '{}',
  permissions_required jsonb not null default '[]',
  side_effects jsonb not null default '[]',
  risk_level risk_level not null default 'medium',
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, tool_key)
);

create table tool_credentials (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  tool_id uuid references tools(id) on delete cascade,
  integration_id uuid references integrations(id) on delete cascade,
  credential_ref text not null,
  scope jsonb not null default '[]',
  expires_at timestamptz,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table connectors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  connector_key text not null,
  name text not null,
  connector_type text not null,
  status integration_status not null default 'disconnected',
  configuration jsonb not null default '{}',
  permissions jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, connector_key)
);

create table agent_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  agent_id uuid not null references agents(id) on delete restrict,
  mission_id uuid,
  task_id uuid,
  status task_status not null default 'queued',
  model_provider text,
  model_name text,
  input jsonb not null default '{}',
  output jsonb not null default '{}',
  error jsonb not null default '{}',
  input_tokens integer,
  output_tokens integer,
  cost_usd numeric(12,6) not null default 0,
  latency_ms integer,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);
