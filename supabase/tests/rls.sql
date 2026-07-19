-- Manual smoke checks for tenant isolation.
begin;
select set_config('app.user_id', '00000000-0000-0000-0000-000000000001', true);
select set_config('app.organization_id', '00000000-0000-0000-0000-000000000001', true);
select count(*) from companies;
select count(*) from projects;
rollback;
