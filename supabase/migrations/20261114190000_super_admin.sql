-- Super Admin (platform owner) support
-- Tracks platform owners separately from company data, and gives companies
-- subscription state (active/plan/trial end) for the Super Admin console.

CREATE TABLE IF NOT EXISTS public.super_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.super_admins ENABLE ROW LEVEL SECURITY;

-- Platform owners are not company members: company scoping is optional.
ALTER TABLE public.users ALTER COLUMN company_id DROP NOT NULL;

-- Subscription state per company.
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'trial';
ALTER TABLE public.companies ADD COLUMN IF NOT EXISTS trial_ends_at timestamptz;

-- Fast check used by the proxy/guard: is the current auth user a platform owner?
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.super_admins sa
    JOIN public.users u ON u.id = sa.user_id
    WHERE u.auth_user_id = auth.uid()
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_super_admin() TO authenticated, anon;
