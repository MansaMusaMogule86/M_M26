-- Kankou growth and CRM
create table crm_companies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  name text not null,
  domain citext,
  lifecycle_stage text not null default 'lead',
  owner_user_id uuid references app_users(id),
  attributes jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  crm_company_id uuid references crm_companies(id) on delete set null,
  first_name text,
  last_name text,
  email citext,
  phone text,
  job_title text,
  lifecycle_stage text not null default 'lead',
  lead_score numeric(10,4) not null default 0,
  owner_user_id uuid references app_users(id),
  consent jsonb not null default '{}',
  attributes jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table opportunities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  crm_company_id uuid references crm_companies(id) on delete set null,
  primary_contact_id uuid references contacts(id) on delete set null,
  name text not null,
  stage text not null,
  amount numeric(18,2) not null default 0,
  currency char(3) not null default 'USD',
  probability numeric(5,4) not null default 0 check (probability between 0 and 1),
  expected_close_date date,
  owner_user_id uuid references app_users(id),
  source text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table opportunity_activities (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  opportunity_id uuid not null references opportunities(id) on delete cascade,
  actor_type actor_type not null,
  actor_id text not null,
  activity_type text not null,
  body text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'
);

create table campaigns (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  name text not null,
  channel text not null,
  status text not null default 'draft',
  budget numeric(18,2) not null default 0,
  currency char(3) not null default 'USD',
  objective text,
  audience jsonb not null default '{}',
  content_plan jsonb not null default '{}',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table campaign_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  campaign_id uuid not null references campaigns(id) on delete cascade,
  contact_id uuid references contacts(id) on delete set null,
  event_type text not null,
  value numeric(18,4),
  metadata jsonb not null default '{}',
  occurred_at timestamptz not null default now()
);

-- Sankore product and engineering
create table repositories (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  provider text not null,
  external_id text,
  full_name text not null,
  default_branch text not null default 'main',
  url text not null,
  visibility text not null default 'private',
  last_synced_at timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider, full_name)
);

create table product_features (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  parent_feature_id uuid references product_features(id) on delete set null,
  title text not null,
  description text not null default '',
  status text not null default 'backlog',
  priority text not null default 'medium',
  acceptance_criteria jsonb not null default '[]',
  owner_user_id uuid references app_users(id),
  owner_agent_id uuid references agents(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table engineering_issues (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  repository_id uuid references repositories(id) on delete cascade,
  external_issue_id text,
  title text not null,
  body text not null default '',
  issue_type text not null default 'task',
  status text not null default 'open',
  severity risk_level not null default 'medium',
  labels jsonb not null default '[]',
  assignee_user_id uuid references app_users(id),
  assignee_agent_id uuid references agents(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table deployments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  repository_id uuid references repositories(id) on delete set null,
  provider text not null,
  environment text not null,
  external_deployment_id text,
  commit_sha text,
  url text,
  status text not null,
  triggered_by_type actor_type not null,
  triggered_by_id text not null,
  started_at timestamptz,
  finished_at timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table test_runs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  repository_id uuid references repositories(id) on delete set null,
  deployment_id uuid references deployments(id) on delete set null,
  test_type text not null,
  status text not null,
  passed integer not null default 0,
  failed integer not null default 0,
  skipped integer not null default 0,
  report_uri text,
  metadata jsonb not null default '{}',
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

-- Griot brand and content
create table brand_profiles (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  name text not null,
  voice jsonb not null default '{}',
  positioning jsonb not null default '{}',
  visual_identity jsonb not null default '{}',
  prohibited_terms jsonb not null default '[]',
  approved_claims jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, name)
);

create table content_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  campaign_id uuid references campaigns(id) on delete set null,
  content_type text not null,
  title text not null,
  body text not null default '',
  status content_status not null default 'draft',
  channels jsonb not null default '[]',
  assets jsonb not null default '[]',
  owner_user_id uuid references app_users(id),
  owner_agent_id uuid references agents(id),
  scheduled_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table media_mentions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  source text not null,
  source_url text,
  title text,
  excerpt text,
  sentiment numeric(5,4),
  reach_estimate bigint,
  evidence jsonb not null default '{}',
  published_at timestamptz,
  captured_at timestamptz not null default now()
);

-- Dendi operations
create table sops (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  owner_mogul_id uuid references moguls(id),
  title text not null,
  slug citext not null,
  purpose text not null,
  steps jsonb not null,
  version integer not null default 1,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug, version)
);

create table service_delivery_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  service_type text not null,
  owner_type actor_type not null,
  owner_id text not null,
  status text not null,
  sla_due_at timestamptz,
  completed_at timestamptz,
  quality_score numeric(5,4),
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Niani finance and commercial intelligence
create table invoices (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  crm_company_id uuid references crm_companies(id) on delete set null,
  invoice_number text not null,
  status invoice_status not null default 'draft',
  currency char(3) not null default 'USD',
  subtotal numeric(18,2) not null default 0,
  tax numeric(18,2) not null default 0,
  total numeric(18,2) not null default 0,
  amount_paid numeric(18,2) not null default 0,
  issued_at date,
  due_at date,
  paid_at timestamptz,
  external_reference text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, invoice_number)
);

create table invoice_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade,
  description text not null,
  quantity numeric(12,4) not null default 1,
  unit_price numeric(18,2) not null,
  total numeric(18,2) not null,
  metadata jsonb not null default '{}'
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  category text not null,
  vendor text,
  amount numeric(18,2) not null,
  currency char(3) not null default 'USD',
  occurred_at date not null,
  verified boolean not null default false,
  evidence_uri text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table revenue_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  invoice_id uuid references invoices(id) on delete set null,
  source text not null,
  amount numeric(18,2) not null,
  currency char(3) not null default 'USD',
  recurring boolean not null default false,
  verified boolean not null default false,
  occurred_at timestamptz not null,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create table cost_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  mission_id uuid references missions(id) on delete set null,
  task_id uuid references mission_tasks(id) on delete set null,
  cost_type text not null,
  provider text,
  model text,
  amount numeric(18,6) not null,
  currency char(3) not null default 'USD',
  units numeric(18,6),
  unit_name text,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'
);

create table usage_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  mission_id uuid references missions(id) on delete set null,
  agent_id uuid references agents(id) on delete set null,
  provider text not null,
  model text,
  input_units bigint not null default 0,
  output_units bigint not null default 0,
  latency_ms integer,
  success boolean not null,
  occurred_at timestamptz not null default now(),
  metadata jsonb not null default '{}'
);

-- Gbara governance
create table risks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  title text not null,
  description text not null,
  category text not null,
  severity risk_level not null,
  likelihood numeric(5,4) check (likelihood between 0 and 1),
  impact numeric(5,4) check (impact between 0 and 1),
  status text not null default 'open',
  owner_user_id uuid references app_users(id),
  owner_mogul_id uuid references moguls(id),
  mitigation jsonb not null default '{}',
  evidence jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contracts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete set null,
  counterparty text not null,
  contract_type text not null,
  status text not null default 'draft',
  effective_at date,
  expires_at date,
  value numeric(18,2),
  currency char(3) default 'USD',
  document_uri text,
  content_hash text,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table contract_obligations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  contract_id uuid not null references contracts(id) on delete cascade,
  title text not null,
  description text not null,
  owner_user_id uuid references app_users(id),
  due_at timestamptz,
  status text not null default 'open',
  evidence jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Segou human and AI workforce
create table people (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  app_user_id uuid references app_users(id) on delete set null,
  workforce_type text not null check (workforce_type in ('employee','contractor','advisor','partner')),
  display_name text not null,
  email citext,
  title text,
  status text not null default 'active',
  capacity_hours_week numeric(8,2),
  cost_rate_hour numeric(12,2),
  currency char(3) default 'USD',
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table workforce_skills (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  category text not null,
  description text not null default '',
  created_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table people_skills (
  organization_id uuid not null references organizations(id) on delete cascade,
  person_id uuid not null references people(id) on delete cascade,
  skill_id uuid not null references workforce_skills(id) on delete cascade,
  proficiency numeric(5,4) not null default 0.5 check (proficiency between 0 and 1),
  verified boolean not null default false,
  primary key (person_id, skill_id)
);

create table workforce_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  project_id uuid references projects(id) on delete cascade,
  person_id uuid references people(id) on delete cascade,
  agent_id uuid references agents(id) on delete cascade,
  role text not null,
  allocation_pct numeric(5,2) not null default 100 check (allocation_pct between 0 and 100),
  starts_at date,
  ends_at date,
  created_at timestamptz not null default now(),
  check ((person_id is not null)::int + (agent_id is not null)::int = 1)
);

create table training_records (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  person_id uuid references people(id) on delete cascade,
  agent_id uuid references agents(id) on delete cascade,
  title text not null,
  provider text,
  status text not null default 'assigned',
  score numeric(5,2),
  completed_at timestamptz,
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  check ((person_id is not null)::int + (agent_id is not null)::int = 1)
);

create table performance_reviews (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  person_id uuid references people(id) on delete cascade,
  agent_id uuid references agents(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  metrics jsonb not null default '{}',
  summary text not null default '',
  score numeric(5,2),
  reviewer_user_id uuid references app_users(id),
  created_at timestamptz not null default now(),
  check ((person_id is not null)::int + (agent_id is not null)::int = 1)
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references app_users(id) on delete cascade,
  notification_type text not null,
  title text not null,
  body text not null,
  severity risk_level not null default 'low',
  entity_type text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
