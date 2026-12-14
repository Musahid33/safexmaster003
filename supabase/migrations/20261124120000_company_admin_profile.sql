-- Optional profile details for company administrators and company users.
alter table public.users add column if not exists profile_photo_url text;
alter table public.users add column if not exists profile_mobile text;
