-- Append-only mission activity feed consumed by the mission-control UI.
create table mission_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  mission_id uuid references missions(id) on delete cascade,
  task_id uuid references mission_tasks(id) on delete set null,
  event_type text not null,
  message text not null,
  payload jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table mission_events enable row level security;

create policy mission_events_tenant_select on mission_events for select using (app.can_access_org(organization_id));
create policy mission_events_tenant_insert on mission_events for insert with check (app.can_access_org(organization_id));
create policy mission_events_tenant_update on mission_events for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id));
create policy mission_events_tenant_delete on mission_events for delete using (app.can_access_org(organization_id));

create index mission_events_mission_time_idx on mission_events(mission_id, created_at);
