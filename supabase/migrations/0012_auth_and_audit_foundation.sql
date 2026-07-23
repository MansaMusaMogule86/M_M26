-- Phase 3: Authentication and Audit Foundation
-- Enhances existing audit infrastructure and approval lifecycle
-- Note: audit_events table already created in 0004 with different schema
-- This migration adds auth-related columns and enhances approvals

-- Update app_users to support OAuth external_auth_id
alter table app_users add column if not exists external_auth_id text unique;
alter table app_users add column if not exists last_active_at timestamptz default now();

-- Enhance audit_events to support user_id (actor from auth) if not already present
alter table audit_events add column if not exists user_id uuid references app_users(id) on delete set null;
alter table audit_events add column if not exists severity text default 'info' check (severity in ('debug', 'info', 'warning', 'error', 'critical'));
alter table audit_events add column if not exists ip_address inet;
alter table audit_events add column if not exists user_agent text;

-- Create indexes for efficient audit queries (if not already present)
create index if not exists audit_events_user_created on audit_events (user_id, created_at desc);
create index if not exists audit_events_severity_created on audit_events (severity, created_at desc);

-- Enhance approvals table to track consumption lifecycle
-- Note: approvals table already created in 0004 with state and expires_at
alter table approvals add column if not exists consumed_at timestamptz;
alter table approvals add column if not exists consumed_by uuid references app_users(id);

-- Create index for efficiently finding pending approvals (if not already present)
create index if not exists approvals_org_state_created on approvals (organization_id, created_at desc)
  where state = 'pending'::approval_state;
