-- Human-readable codes for companies and locations (e.g. E123, WB).
alter table public.companies add column code text check (code is null or code ~ '^[A-Za-z0-9][A-Za-z0-9-]{1,19}$');
alter table public.locations add column code text check (code is null or code ~ '^[A-Za-z0-9][A-Za-z0-9-]{1,19}$');
create unique index companies_code_idx on public.companies(code) where code is not null;
create unique index locations_company_code_idx on public.locations(company_id, code) where code is not null;
