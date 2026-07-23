-- Phase 4: Agent Runtime Foundation
-- Adds agent definitions, tool registry, permissions, and execution tracking

-- Agent definitions table
create table if not exists agents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  version text not null default '1.0.0',
  description text,
  capabilities text[] not null default '{}',
  permissions_required text[] not null default '{}',
  model_preference jsonb not null,
  constraints jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name, version)
);

-- Tool definitions table
create table if not exists tools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category text not null check (category in ('code', 'data', 'api', 'file', 'system', 'integration')),
  schema jsonb not null,
  permission_level text not null check (permission_level in ('public', 'member', 'admin', 'owner')) default 'admin',
  approval_required boolean not null default false,
  cost_per_call_usd numeric(10,6) not null default 0,
  rate_limit jsonb not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (name)
);

-- Tool permissions by role
create table if not exists tool_permissions (
  id uuid primary key default gen_random_uuid(),
  tool_id uuid not null references tools(id) on delete cascade,
  role text not null check (role in ('platform_owner', 'owner', 'admin', 'operator', 'approver', 'member', 'viewer')),
  allowed boolean not null default false,
  requires_approval boolean not null default false,
  rate_limits jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (tool_id, role)
);

-- Provider credentials (encrypted)
create table if not exists provider_credentials (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  provider text not null check (provider in ('openai', 'anthropic', 'ollama')),
  credential_key text not null,
  credential_value_encrypted text not null,
  is_active boolean not null default true,
  last_verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, provider, credential_key)
);

-- Execution sessions for sandboxing
create table if not exists execution_sessions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references app_users(id) on delete set null,
  agent_id uuid references agents(id) on delete set null,
  status text not null check (status in ('active', 'paused', 'completed', 'failed', 'cancelled')) default 'active',
  sandbox_context jsonb not null,
  cost_used_usd numeric(12,6) not null default 0,
  tools_invoked text[] not null default '{}',
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Tool invocation audit trail
create table if not exists tool_invocations (
  id uuid primary key default gen_random_uuid(),
  session_id uuid references execution_sessions(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid references app_users(id) on delete set null,
  tool_id uuid not null references tools(id) on delete restrict,
  status text not null check (status in ('pending', 'running', 'success', 'failed')) default 'pending',
  input jsonb not null default '{}',
  output jsonb,
  error text,
  cost_usd numeric(10,6) not null default 0,
  tokens_used jsonb,
  invoked_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Cost tracking per organization per model
create table if not exists provider_cost_tracking (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  provider text not null check (provider in ('openai', 'anthropic', 'ollama')),
  model text not null,
  usage_type text not null check (usage_type in ('input_tokens', 'output_tokens', 'requests')),
  quantity numeric(18,0) not null,
  cost_usd numeric(12,8) not null,
  recorded_at timestamptz not null default now(),
  month text not null, -- YYYY-MM format
  created_at timestamptz not null default now()
);

-- Available models across providers
create table if not exists model_options (
  id uuid primary key default gen_random_uuid(),
  provider text not null check (provider in ('openai', 'anthropic', 'ollama')),
  model_id text not null,
  display_name text not null,
  context_window integer not null,
  max_output_tokens integer,
  cost_per_1m_input_tokens numeric(10,8) not null default 0,
  cost_per_1m_output_tokens numeric(10,8) not null default 0,
  supports_vision boolean not null default false,
  supports_function_calling boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, model_id)
);

-- Indexes can be added separately after tables are verified

-- Enable RLS on tables
alter table agents enable row level security;
alter table tools enable row level security;
alter table tool_permissions enable row level security;
alter table provider_credentials enable row level security;
alter table execution_sessions enable row level security;
alter table tool_invocations enable row level security;
alter table provider_cost_tracking enable row level security;
alter table model_options enable row level security;

-- RLS Policies: agents (read-only for org members)
create policy agents_select on agents
  for select
  using (true); -- Agents are global, readable by all

create policy agents_insert on agents
  for insert
  with check (false); -- Only service role can insert

-- RLS Policies: tools (read-only for all, managed by service role)
create policy tools_select on tools
  for select
  using (true); -- Tools are global, readable by all

create policy tools_insert on tools
  for insert
  with check (false); -- Only service role can insert

-- RLS Policies: tool_permissions (read-only)
create policy tool_permissions_select on tool_permissions
  for select
  using (true);

create policy tool_permissions_insert on tool_permissions
  for insert
  with check (false);

-- RLS Policies: provider_credentials (org-scoped)
create policy provider_credentials_select on provider_credentials
  for select
  using (app.can_access_org(organization_id));

create policy provider_credentials_insert on provider_credentials
  for insert
  with check (app.can_access_org(organization_id));

-- RLS Policies: execution_sessions (org-scoped)
create policy execution_sessions_select on execution_sessions
  for select
  using (app.can_access_org(organization_id));

create policy execution_sessions_insert on execution_sessions
  for insert
  with check (app.can_access_org(organization_id));

create policy execution_sessions_update on execution_sessions
  for update
  using (app.can_access_org(organization_id))
  with check (app.can_access_org(organization_id));

-- RLS Policies: tool_invocations (org-scoped, audit trail)
create policy tool_invocations_select on tool_invocations
  for select
  using (app.can_access_org(organization_id));

create policy tool_invocations_insert on tool_invocations
  for insert
  with check (app.can_access_org(organization_id));

create policy tool_invocations_no_update on tool_invocations
  for update
  using (false); -- Audit trail is immutable

create policy tool_invocations_no_delete on tool_invocations
  for delete
  using (false); -- Audit trail is immutable

-- RLS Policies: provider_cost_tracking (org-scoped, read-only)
create policy provider_cost_select on provider_cost_tracking
  for select
  using (app.can_access_org(organization_id));

create policy provider_cost_insert on provider_cost_tracking
  for insert
  with check (app.can_access_org(organization_id));

-- RLS Policies: model_options (global)
create policy model_options_select on model_options
  for select
  using (true);

create policy model_options_insert on model_options
  for insert
  with check (false); -- Only service role
