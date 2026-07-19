create table app_users (
  id uuid primary key default gen_random_uuid(),
  external_auth_id text unique,
  email citext unique,
  display_name text not null default '',
  avatar_url text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug citext not null unique,
  settings jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table organization_members (
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references app_users(id) on delete cascade,
  role text not null check (role in ('owner','admin','operator','auditor','member','guest')),
  status text not null default 'active' check (status in ('invited','active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);

create or replace function app.can_access_org(target_organization_id uuid) returns boolean
language sql stable security definer set search_path = public, app set row_security = off as $$
  select app.is_service_role()
    or exists (
      select 1 from organization_members m
      where m.organization_id = target_organization_id
        and m.user_id = app.current_user_id()
        and m.status = 'active'
    )
$$;

create table companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  slug citext not null,
  legal_name text,
  website_url text,
  industry text,
  country_code text,
  status company_status not null default 'draft',
  description text not null default '',
  metadata jsonb not null default '{}',
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table company_members (
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references app_users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (company_id, user_id)
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete set null,
  name text not null,
  slug citext not null,
  asset_type asset_type not null,
  objective text not null default '',
  status project_status not null default 'planning',
  repository_url text,
  local_path text,
  deployment_url text,
  database_reference text,
  technology_stack jsonb not null default '[]',
  contract_value numeric(18,2) not null default 0,
  currency char(3) not null default 'USD',
  revenue_received numeric(18,2) not null default 0,
  outstanding_amount numeric(18,2) not null default 0,
  monthly_cost numeric(18,2) not null default 0,
  metadata jsonb not null default '{}',
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);

create table project_members (
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null references app_users(id) on delete cascade,
  role text not null default 'member',
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table integrations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  provider text not null,
  integration_type text not null,
  status integration_status not null default 'disconnected',
  external_account_id text,
  configuration jsonb not null default '{}',
  credential_ref text,
  last_synced_at timestamptz,
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table company_twin_nodes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  node_type text not null,
  label text not null,
  description text not null default '',
  status text not null default 'unknown',
  properties jsonb not null default '{}',
  source text,
  evidence_type evidence_type not null default 'inferred',
  confidence numeric(5,4) not null default 0 check (confidence between 0 and 1),
  freshness_at timestamptz,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table project_twin_nodes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  node_type text not null,
  label text not null,
  description text not null default '',
  status text not null default 'unknown',
  properties jsonb not null default '{}',
  source text,
  evidence_type evidence_type not null default 'inferred',
  confidence numeric(5,4) not null default 0 check (confidence between 0 and 1),
  freshness_at timestamptz,
  verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table company_metrics (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  metric_key text not null,
  label text not null,
  value jsonb not null,
  unit text,
  source text not null,
  evidence_type evidence_type not null,
  confidence numeric(5,4) not null check (confidence between 0 and 1),
  freshness_at timestamptz not null,
  verified boolean not null default false,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
