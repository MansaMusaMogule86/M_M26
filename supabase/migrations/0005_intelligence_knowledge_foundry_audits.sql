create table signals (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  source text not null,
  signal_type text not null,
  title text not null,
  summary text not null,
  severity risk_level not null default 'medium',
  evidence jsonb not null default '[]',
  confidence numeric(5,4) not null check (confidence between 0 and 1),
  freshness_at timestamptz not null,
  acknowledged_at timestamptz,
  created_at timestamptz not null default now()
);

create table simulations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  mission_id uuid references missions(id) on delete set null,
  name text not null,
  objective text not null,
  baseline jsonb not null default '{}',
  assumptions jsonb not null default '[]',
  status text not null default 'draft',
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table simulation_scenarios (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  simulation_id uuid not null references simulations(id) on delete cascade,
  name text not null,
  scenario_type text not null default 'expected',
  levers jsonb not null default '{}',
  projected_metrics jsonb not null default '{}',
  confidence numeric(5,4) check (confidence between 0 and 1),
  rationale text not null default '',
  created_at timestamptz not null default now()
);

create table recommendations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  mission_id uuid references missions(id) on delete cascade,
  mogul_id uuid references moguls(id) on delete set null,
  title text not null,
  summary text not null,
  rationale text not null,
  evidence jsonb not null default '[]',
  risk_level risk_level not null default 'medium',
  confidence numeric(5,4) check (confidence between 0 and 1),
  expected_impact jsonb not null default '{}',
  status text not null default 'proposed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table interventions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  mission_id uuid references missions(id) on delete set null,
  recommendation_id uuid references recommendations(id) on delete set null,
  intervention_code text not null,
  title text not null,
  severity risk_level not null,
  status text not null default 'open',
  owner_mogul_id uuid references moguls(id),
  evidence jsonb not null default '[]',
  response_plan jsonb not null default '{}',
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  unique (organization_id, intervention_code)
);

create table outcomes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  mission_id uuid references missions(id) on delete set null,
  intervention_id uuid references interventions(id) on delete set null,
  status outcome_status not null default 'pending',
  expected jsonb not null default '{}',
  actual jsonb not null default '{}',
  variance jsonb not null default '{}',
  evidence jsonb not null default '[]',
  measured_at timestamptz,
  verified_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table knowledge_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  mogul_id uuid references moguls(id) on delete set null,
  item_type text not null,
  title text not null,
  content text not null,
  summary text not null default '',
  source_uri text,
  source_hash text,
  privacy_zone data_classification not null default 'internal',
  metadata jsonb not null default '{}',
  embedding vector,
  freshness_at timestamptz,
  created_by_type actor_type not null default 'human',
  created_by_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table knowledge_links (
  organization_id uuid not null references organizations(id) on delete cascade,
  source_item_id uuid not null references knowledge_items(id) on delete cascade,
  target_item_id uuid not null references knowledge_items(id) on delete cascade,
  relation text not null,
  weight numeric(5,4) not null default 1 check (weight between 0 and 1),
  created_at timestamptz not null default now(),
  primary key (source_item_id, target_item_id, relation),
  check (source_item_id <> target_item_id)
);

create table foundry_assets (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  source_project_id uuid references projects(id) on delete set null,
  owner_mogul_id uuid references moguls(id) on delete set null,
  asset_key text not null,
  name text not null,
  asset_type text not null,
  description text not null,
  status text not null default 'draft',
  visibility text not null default 'private',
  latest_version text not null default '0.1.0',
  permissions_required jsonb not null default '[]',
  side_effects jsonb not null default '[]',
  quality_score numeric(5,4) check (quality_score between 0 and 1),
  created_by uuid references app_users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, asset_key)
);

create table foundry_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  foundry_asset_id uuid not null references foundry_assets(id) on delete cascade,
  version text not null,
  manifest jsonb not null,
  artifact_uri text,
  checksum text,
  security_scan jsonb not null default '{}',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  unique (foundry_asset_id, version)
);

create table web_audits (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete set null,
  project_id uuid references projects(id) on delete set null,
  mode text not null check (mode in ('website','manual','connected')),
  website_url text,
  status text not null default 'queued',
  consent_confirmed boolean not null default false,
  max_pages integer not null default 25,
  pages_scanned integer not null default 0,
  overall_score numeric(5,2),
  confidence numeric(5,4) check (confidence between 0 and 1),
  summary jsonb not null default '{}',
  error jsonb not null default '{}',
  created_by uuid references app_users(id),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table audit_findings (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  audit_id uuid not null references web_audits(id) on delete cascade,
  layer text not null,
  title text not null,
  description text not null,
  severity risk_level not null,
  evidence_type evidence_type not null,
  evidence jsonb not null default '[]',
  confidence numeric(5,4) not null check (confidence between 0 and 1),
  recommended_moguls jsonb not null default '[]',
  recommended_action text not null,
  created_at timestamptz not null default now()
);
