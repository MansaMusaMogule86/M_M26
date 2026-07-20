-- Phase 4: Mission Runtime support tables and columns.
-- Adds the artifacts table (missing from prior migrations) and execution
-- bookkeeping columns so the worker can run a durable, governed lifecycle.

create type artifact_status as enum ('draft', 'generated', 'reviewed', 'approved', 'archived');

create table if not exists artifacts (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  company_id uuid references companies(id) on delete set null,
  project_id uuid references projects(id) on delete set null,
  mission_id uuid references missions(id) on delete cascade,
  task_id uuid references mission_tasks(id) on delete cascade,
  owner_mogul_id uuid references moguls(id) on delete set null,
  kind text not null default 'document',
  title text not null,
  summary text not null default '',
  body text not null default '',
  mime_type text not null default 'text/markdown',
  version integer not null default 1,
  status artifact_status not null default 'draft',
  classification data_classification not null default 'internal',
  metadata jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_artifacts_mission on artifacts(mission_id);
create index if not exists idx_artifacts_project on artifacts(project_id);

-- Execution bookkeeping on missions.
alter table missions
  add column if not exists approved_at timestamptz,
  add column if not exists queued_at timestamptz,
  add column if not exists running_at timestamptz,
  add column if not exists completed_at timestamptz,
  add column if not exists cancelled_at timestamptz,
  add column if not exists paused_at timestamptz,
  add column if not exists resume_token text;

-- Task runtime lease / heartbeat for the worker.
alter table mission_tasks
  add column if not exists lease_token text,
  add column if not exists leased_until timestamptz,
  add column if not exists heartbeat_at timestamptz,
  add column if not exists depends_on uuid[] not null default '{}';

-- Approval enforcement flag + verification evidence on missions.
alter table missions
  add column if not exists verification_status text not null default 'pending',
  add column if not exists verification_evidence jsonb not null default '{}';
