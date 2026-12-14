-- Employee archival: archived employees leave the active directory but keep their history.
alter table public.users add column archived_at timestamptz;
create index users_company_archived_idx on public.users(company_id) where archived_at is null;
