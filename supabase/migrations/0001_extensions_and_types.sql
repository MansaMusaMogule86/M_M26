create extension if not exists pgcrypto;
create extension if not exists vector;
create extension if not exists citext;

create schema if not exists app;

create type asset_type as enum ('venture', 'client', 'internal');
create type company_status as enum ('draft', 'active', 'paused', 'archived');
create type project_status as enum ('idea', 'planning', 'active', 'blocked', 'maintenance', 'completed', 'archived');
create type mission_status as enum ('draft', 'planning', 'awaiting_data', 'awaiting_approval', 'approved', 'running', 'blocked', 'failed', 'completed', 'verified', 'cancelled');
create type execution_mode as enum ('advisory', 'shadow', 'approval_required', 'low_risk_autonomous', 'scheduled_autonomous');
create type task_status as enum ('queued', 'ready', 'running', 'blocked', 'failed', 'completed', 'verified', 'cancelled');
create type approval_state as enum ('pending', 'approved', 'rejected', 'expired', 'cancelled');
create type policy_effect as enum ('allow', 'deny', 'require_approval');
create type risk_level as enum ('low', 'medium', 'high', 'critical');
create type data_classification as enum ('public', 'internal', 'confidential', 'regulated');
create type evidence_type as enum ('observed', 'inferred', 'connected', 'founder_confirmed');
create type actor_type as enum ('human', 'agent', 'service', 'system');
create type agent_status as enum ('draft', 'active', 'paused', 'degraded', 'retired');
create type integration_status as enum ('disconnected', 'connected', 'degraded', 'revoked');
create type outcome_status as enum ('pending', 'measured', 'verified', 'disputed');
create type workflow_run_status as enum ('queued', 'running', 'paused', 'failed', 'completed', 'cancelled');
create type invoice_status as enum ('draft', 'sent', 'partially_paid', 'paid', 'overdue', 'void');
create type content_status as enum ('draft', 'review', 'approved', 'scheduled', 'published', 'archived');

create or replace function app.current_user_id() returns uuid
language sql stable as $$
  select coalesce(
    nullif(current_setting('app.user_id', true), '')::uuid,
    nullif(current_setting('request.jwt.claim.sub', true), '')::uuid,
    nullif((nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'), '')::uuid
  )
$$;

create or replace function app.is_service_role() returns boolean
language sql stable as $$
  select coalesce(nullif(current_setting('app.service_role', true), '')::boolean, false)
    or coalesce((nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role') = 'service_role', false)
$$;

create or replace function app.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
