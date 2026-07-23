-- Phase 6: Calendar Command Center
-- Adds complete calendar system with events, recurrence, reminders, integrations, and execution linking

-- Calendar definitions (organization-scoped)
create table if not exists calendars (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  created_by uuid not null references app_users(id) on delete restrict,
  name text not null,
  description text,
  color text not null default '#d6ad55', -- gold
  is_primary boolean not null default false,
  timezone text not null default 'Asia/Dubai',
  visibility text not null check (visibility in ('private', 'organization', 'public')) default 'organization',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Calendar events (instances)
create table if not exists calendar_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  calendar_id uuid not null references calendars(id) on delete cascade,
  created_by uuid not null references app_users(id) on delete restrict,
  updated_by uuid references app_users(id) on delete set null,

  -- Core event fields
  title text not null,
  description text,
  event_type text not null check (event_type in (
    'mission_execution', 'mission_deadline', 'workflow_execution', 'approval_deadline',
    'founder_review', 'agent_assignment', 'team_meeting', 'client_meeting',
    'reminder', 'external_calendar_event', 'system_maintenance', 'integration_renewal',
    'cost_review', 'custom_organization_event'
  )),

  -- Datetime fields (stored in UTC)
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  all_day boolean not null default false,
  timezone_display text not null default 'Asia/Dubai', -- user's viewing timezone

  -- Status and lifecycle
  status text not null check (status in ('draft', 'scheduled', 'active', 'completed', 'cancelled', 'failed', 'blocked')) default 'draft',
  priority text not null check (priority in ('critical', 'high', 'normal', 'low')) default 'normal',

  -- Resource links
  mission_id uuid references missions(id) on delete set null,
  mission_execution_id uuid references mission_executions(id) on delete set null,
  task_execution_id uuid references task_executions(id) on delete set null,
  approval_request_id uuid references approval_requests(id) on delete set null,
  agent_id uuid references agents(id) on delete set null,
  workflow_id uuid references workflows(id) on delete set null,

  -- Execution policy
  requires_approval boolean not null default false,
  approval_expires_at timestamptz,
  execution_budget_usd numeric(12,6),
  estimated_cost_usd numeric(12,6),
  actual_cost_usd numeric(12,6),

  -- Visibility and ownership
  organizer_id uuid references app_users(id) on delete set null,

  -- Recurrence
  recurrence_rule_id uuid references event_recurrence_rules(id) on delete set null,
  is_recurring boolean not null default false,
  recurring_parent_id uuid references calendar_events(id) on delete set null,
  recurrence_exception_date date, -- for exceptions to recurring series

  -- Source tracking
  source text not null check (source in ('manual', 'mission_scheduler', 'workflow_scheduler', 'external_calendar', 'system')) default 'manual',
  external_event_id text, -- for synced events (Google Calendar ID, etc.)
  external_provider text, -- 'google', 'microsoft', 'outlook', etc.

  -- Metadata
  metadata jsonb not null default '{}',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enforce ends_at > starts_at
alter table calendar_events add constraint calendar_events_time_order check (ends_at > starts_at);

-- Event participants (attendees)
create table if not exists event_participants (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  event_id uuid not null references calendar_events(id) on delete cascade,
  user_id uuid not null references app_users(id) on delete cascade,

  response_status text not null check (response_status in ('pending', 'accepted', 'declined', 'tentative', 'no_response')) default 'no_response',
  response_at timestamptz,

  is_organizer boolean not null default false,
  is_required boolean not null default true,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (event_id, user_id)
);

-- Event resources (agents, tools, budget allocations)
create table if not exists event_resources (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  event_id uuid not null references calendar_events(id) on delete cascade,

  resource_type text not null check (resource_type in ('agent', 'tool', 'budget', 'dependency')) default 'agent',
  resource_id uuid, -- agent_id or tool_id (flexible)
  resource_name text not null,

  -- Allocation
  allocated_budget_usd numeric(12,6),
  is_required boolean not null default true,

  created_at timestamptz not null default now()
);

-- Recurrence rules (RFC 5545 compatible RRULE)
create table if not exists event_recurrence_rules (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,

  -- RRULE components
  freq text not null check (freq in ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY', 'CUSTOM')),
  interval integer not null default 1 check (interval > 0),

  -- Daily/Weekly/Monthly config
  byday text, -- e.g., 'MO,WE,FR' or 'SU'
  bymonthday text, -- e.g., '15' or '1,15'
  bymonth text, -- e.g., '1,3,5'

  -- Termination
  dtstart date not null,
  until date,
  count integer, -- max occurrences

  -- Metadata
  metadata jsonb not null default '{}',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Event reminders (internal + external delivery)
create table if not exists event_reminders (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  event_id uuid not null references calendar_events(id) on delete cascade,
  user_id uuid not null references app_users(id) on delete cascade,

  -- Reminder timing (minutes before event)
  minutes_before integer not null check (minutes_before > 0),

  -- Delivery channels
  notify_in_app boolean not null default true,
  notify_email boolean not null default false,
  notify_sms boolean not null default false,
  notify_whatsapp boolean not null default false,

  -- Delivery state
  status text not null check (status in ('pending', 'sent', 'failed', 'cancelled')) default 'pending',
  scheduled_for timestamptz,
  sent_at timestamptz,
  failed_reason text,

  -- Idempotency
  delivery_key text unique,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Event dependencies (linking events to tasks/missions)
create table if not exists event_dependencies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  event_id uuid not null references calendar_events(id) on delete cascade,

  dependent_event_id uuid not null references calendar_events(id) on delete cascade,
  condition text not null check (condition in ('success', 'failure', 'always')) default 'success',

  created_at timestamptz not null default now(),

  unique (event_id, dependent_event_id)
);

-- Event execution links (tying calendar events to actual executions)
create table if not exists event_execution_links (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  event_id uuid not null references calendar_events(id) on delete cascade,

  execution_type text not null check (execution_type in ('mission_execution', 'task_execution', 'workflow_execution', 'agent_execution')),
  execution_id uuid not null,

  started_at timestamptz,
  completed_at timestamptz,
  status text not null check (status in ('pending', 'running', 'success', 'failed', 'cancelled')) default 'pending',

  output jsonb,
  error text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- External calendar connections (provider integrations)
create table if not exists calendar_connections (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  created_by uuid not null references app_users(id) on delete restrict,

  provider text not null check (provider in ('google', 'microsoft', 'outlook', 'ical')) default 'google',
  provider_account_email text not null,
  provider_calendar_id text not null,

  status text not null check (status in ('connected', 'disconnected', 'error', 'token_expired')) default 'connected',
  error_message text,

  -- Sync configuration
  sync_enabled boolean not null default true,
  sync_direction text not null check (sync_direction in ('read_only', 'write_only', 'bidirectional')) default 'bidirectional',
  last_sync_at timestamptz,
  next_sync_at timestamptz,

  -- Credentials (reference only, never expose token)
  credential_ref text,
  expires_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (organization_id, provider, provider_calendar_id)
);

-- Calendar sync state (incremental sync tracking)
create table if not exists calendar_sync_states (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  connection_id uuid not null references calendar_connections(id) on delete cascade,

  sync_token text, -- provider's incremental sync cursor
  last_full_sync_at timestamptz,
  last_incremental_sync_at timestamptz,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  unique (connection_id)
);

-- User preferences (timezone, display settings)
create table if not exists user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references app_users(id) on delete cascade,

  timezone text not null default 'Asia/Dubai',
  calendar_view text not null check (calendar_view in ('month', 'week', 'day', 'agenda', 'command')) default 'command',
  week_starts_on text not null default 'monday', -- monday or sunday
  show_weekends boolean not null default true,
  hour_format text not null check (hour_format in ('12h', '24h')) default '24h',

  -- Calendar display
  show_all_day_events boolean not null default true,
  show_past_events boolean not null default false,
  default_event_duration_minutes integer not null default 60 check (default_event_duration_minutes > 0),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for performance
create index if not exists idx_calendars_org_id on calendars(organization_id);
create index if not exists idx_calendars_created_by on calendars(created_by);
create index if not exists idx_calendars_is_primary on calendars(organization_id, is_primary) where is_primary = true;

create index if not exists idx_calendar_events_org_id on calendar_events(organization_id);
create index if not exists idx_calendar_events_calendar_id on calendar_events(calendar_id);
create index if not exists idx_calendar_events_status on calendar_events(status);
create index if not exists idx_calendar_events_starts_at on calendar_events(starts_at);
create index if not exists idx_calendar_events_ends_at on calendar_events(ends_at);
create index if not exists idx_calendar_events_mission_id on calendar_events(mission_id);
create index if not exists idx_calendar_events_mission_execution_id on calendar_events(mission_execution_id);
create index if not exists idx_calendar_events_approval_request_id on calendar_events(approval_request_id);
create index if not exists idx_calendar_events_agent_id on calendar_events(agent_id);
create index if not exists idx_calendar_events_organizer_id on calendar_events(organizer_id);
create index if not exists idx_calendar_events_type on calendar_events(event_type);
create index if not exists idx_calendar_events_priority on calendar_events(priority);
create index if not exists idx_calendar_events_recurring_parent on calendar_events(recurring_parent_id);

create index if not exists idx_event_participants_event_id on event_participants(event_id);
create index if not exists idx_event_participants_user_id on event_participants(user_id);
create index if not exists idx_event_participants_org_user on event_participants(organization_id, user_id);
create index if not exists idx_event_participants_response on event_participants(response_status);

create index if not exists idx_event_resources_event_id on event_resources(event_id);
create index if not exists idx_event_resources_resource_type on event_resources(resource_type);

create index if not exists idx_event_recurrence_org_id on event_recurrence_rules(organization_id);

create index if not exists idx_event_reminders_event_id on event_reminders(event_id);
create index if not exists idx_event_reminders_user_id on event_reminders(user_id);
create index if not exists idx_event_reminders_status on event_reminders(status);
create index if not exists idx_event_reminders_scheduled_for on event_reminders(scheduled_for) where status = 'pending';

create index if not exists idx_event_dependencies_event_id on event_dependencies(event_id);
create index if not exists idx_event_dependencies_dependent_id on event_dependencies(dependent_event_id);

create index if not exists idx_event_execution_links_event_id on event_execution_links(event_id);
create index if not exists idx_event_execution_links_execution_id on event_execution_links(execution_id);

create index if not exists idx_calendar_connections_org_id on calendar_connections(organization_id);
create index if not exists idx_calendar_connections_provider on calendar_connections(provider);
create index if not exists idx_calendar_connections_status on calendar_connections(status);

create index if not exists idx_calendar_sync_states_connection_id on calendar_sync_states(connection_id);

create index if not exists idx_user_preferences_timezone on user_preferences(timezone);

-- Enable RLS on all calendar tables
alter table calendars enable row level security;
alter table calendar_events enable row level security;
alter table event_participants enable row level security;
alter table event_resources enable row level security;
alter table event_recurrence_rules enable row level security;
alter table event_reminders enable row level security;
alter table event_dependencies enable row level security;
alter table event_execution_links enable row level security;
alter table calendar_connections enable row level security;
alter table calendar_sync_states enable row level security;
alter table user_preferences enable row level security;

-- RLS Policies: calendars
create policy calendars_tenant_select on calendars for select using (app.can_access_org(organization_id));
create policy calendars_tenant_insert on calendars for insert with check (app.can_access_org(organization_id));
create policy calendars_tenant_update on calendars for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy calendars_tenant_delete on calendars for delete using (app.can_access_org(organization_id));

-- RLS Policies: calendar_events
create policy calendar_events_tenant_select on calendar_events for select using (app.can_access_org(organization_id));
create policy calendar_events_tenant_insert on calendar_events for insert with check (app.can_access_org(organization_id));
create policy calendar_events_tenant_update on calendar_events for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy calendar_events_tenant_delete on calendar_events for delete using (app.can_access_org(organization_id));

-- RLS Policies: event_participants
create policy event_participants_tenant_select on event_participants for select using (app.can_access_org(organization_id));
create policy event_participants_tenant_insert on event_participants for insert with check (app.can_access_org(organization_id));
create policy event_participants_tenant_update on event_participants for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy event_participants_tenant_delete on event_participants for delete using (app.can_access_org(organization_id));

-- RLS Policies: event_resources
create policy event_resources_tenant_select on event_resources for select using (app.can_access_org(organization_id));
create policy event_resources_tenant_insert on event_resources for insert with check (app.can_access_org(organization_id));
create policy event_resources_tenant_update on event_resources for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy event_resources_tenant_delete on event_resources for delete using (app.can_access_org(organization_id));

-- RLS Policies: event_recurrence_rules
create policy event_recurrence_rules_tenant_select on event_recurrence_rules for select using (app.can_access_org(organization_id));
create policy event_recurrence_rules_tenant_insert on event_recurrence_rules for insert with check (app.can_access_org(organization_id));
create policy event_recurrence_rules_tenant_update on event_recurrence_rules for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy event_recurrence_rules_tenant_delete on event_recurrence_rules for delete using (app.can_access_org(organization_id));

-- RLS Policies: event_reminders
create policy event_reminders_tenant_select on event_reminders for select using (app.can_access_org(organization_id));
create policy event_reminders_tenant_insert on event_reminders for insert with check (app.can_access_org(organization_id));
create policy event_reminders_tenant_update on event_reminders for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy event_reminders_tenant_delete on event_reminders for delete using (app.can_access_org(organization_id));

-- RLS Policies: event_dependencies
create policy event_dependencies_tenant_select on event_dependencies for select using (app.can_access_org(organization_id));
create policy event_dependencies_tenant_insert on event_dependencies for insert with check (app.can_access_org(organization_id));
create policy event_dependencies_tenant_update on event_dependencies for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy event_dependencies_tenant_delete on event_dependencies for delete using (app.can_access_org(organization_id));

-- RLS Policies: event_execution_links
create policy event_execution_links_tenant_select on event_execution_links for select using (app.can_access_org(organization_id));
create policy event_execution_links_tenant_insert on event_execution_links for insert with check (app.can_access_org(organization_id));
create policy event_execution_links_tenant_update on event_execution_links for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy event_execution_links_tenant_delete on event_execution_links for delete using (app.can_access_org(organization_id));

-- RLS Policies: calendar_connections
create policy calendar_connections_tenant_select on calendar_connections for select using (app.can_access_org(organization_id));
create policy calendar_connections_tenant_insert on calendar_connections for insert with check (app.can_access_org(organization_id));
create policy calendar_connections_tenant_update on calendar_connections for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy calendar_connections_tenant_delete on calendar_connections for delete using (app.can_access_org(organization_id));

-- RLS Policies: calendar_sync_states
create policy calendar_sync_states_tenant_select on calendar_sync_states for select using (app.can_access_org(organization_id));
create policy calendar_sync_states_tenant_insert on calendar_sync_states for insert with check (app.can_access_org(organization_id));
create policy calendar_sync_states_tenant_update on calendar_sync_states for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy calendar_sync_states_tenant_delete on calendar_sync_states for delete using (app.can_access_org(organization_id));

-- RLS Policies: user_preferences (user-scoped)
create policy user_preferences_select on user_preferences for select
  using (user_id = app.current_user_id() or app.is_service_role());
create policy user_preferences_insert on user_preferences for insert
  with check (user_id = app.current_user_id() or app.is_service_role());
create policy user_preferences_update on user_preferences for update
  using (user_id = app.current_user_id() or app.is_service_role())
  with check (user_id = app.current_user_id() or app.is_service_role());
create policy user_preferences_delete on user_preferences for delete
  using (user_id = app.current_user_id() or app.is_service_role());

-- Audit triggers (write events on insert/update/delete)
create trigger calendar_events_audit
  after insert or update or delete on calendar_events
  for each row execute function audit.record_audit_event('calendar_events');

create trigger calendars_audit
  after insert or update or delete on calendars
  for each row execute function audit.record_audit_event('calendars');

create trigger event_participants_audit
  after insert or update or delete on event_participants
  for each row execute function audit.record_audit_event('event_participants');

create trigger event_reminders_audit
  after insert or update or delete on event_reminders
  for each row execute function audit.record_audit_event('event_reminders');
