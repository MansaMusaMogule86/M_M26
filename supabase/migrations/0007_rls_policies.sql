alter table app_users enable row level security;
alter table organizations enable row level security;

create policy app_users_self_select on app_users for select using (app.is_service_role() or id = app.current_user_id());
create policy app_users_self_update on app_users for update using (app.is_service_role() or id = app.current_user_id()) with check (app.is_service_role() or id = app.current_user_id());
create policy organizations_tenant_select on organizations for select using (app.can_access_org(id));
create policy organizations_tenant_update on organizations for update using (app.can_access_org(id)) with check (app.can_access_org(id));

-- Every table containing organization_id receives the same tenant boundary.
do $$
declare r record;
begin
  for r in
    select distinct table_name
    from information_schema.columns
    where table_schema = 'public'
      and column_name = 'organization_id'
      and table_name not in ('organizations')
  loop
    execute format('alter table public.%I enable row level security', r.table_name);
    execute format('drop policy if exists %I on public.%I', r.table_name || '_tenant_select', r.table_name);
    execute format('drop policy if exists %I on public.%I', r.table_name || '_tenant_insert', r.table_name);
    execute format('drop policy if exists %I on public.%I', r.table_name || '_tenant_update', r.table_name);
    execute format('drop policy if exists %I on public.%I', r.table_name || '_tenant_delete', r.table_name);
    execute format('create policy %I on public.%I for select using (app.can_access_org(organization_id))', r.table_name || '_tenant_select', r.table_name);
    execute format('create policy %I on public.%I for insert with check (app.can_access_org(organization_id))', r.table_name || '_tenant_insert', r.table_name);
    execute format('create policy %I on public.%I for update using (app.can_access_org(organization_id)) with check (app.can_access_org(organization_id))', r.table_name || '_tenant_update', r.table_name);
    execute format('create policy %I on public.%I for delete using (app.can_access_org(organization_id))', r.table_name || '_tenant_delete', r.table_name);
  end loop;
end $$;
