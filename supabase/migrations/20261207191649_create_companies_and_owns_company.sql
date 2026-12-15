/*
# Companies table + owns_company helper

1. New Tables
- `companies`: company profiles owned by recruiters (name, logo, industry, size,
  location, website, description, culture/benefits, verification status,
  is_demo flag for seeded showcase data).
2. New Functions
- `owns_company(company uuid)`: true when caller owns the given company row.
3. Security
- RLS on companies: public read for authenticated users, owner-only writes,
  admin full access.
*/

CREATE TABLE IF NOT EXISTS public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  logo_url text,
  industry text,
  location text,
  size text,
  website text,
  description text,
  culture text,
  benefits text,
  is_verified boolean NOT NULL DEFAULT false,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_companies_owner ON public.companies(owner_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.companies TO authenticated;

CREATE OR REPLACE FUNCTION public.owns_company(company uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.companies
    WHERE id = company AND owner_id = auth.uid()
  );
$$;

REVOKE EXECUTE ON FUNCTION public.owns_company(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owns_company(uuid) TO authenticated;

DROP POLICY IF EXISTS "companies_public_read" ON public.companies;
CREATE POLICY "companies_public_read" ON public.companies FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "companies_insert_own" ON public.companies;
CREATE POLICY "companies_insert_own" ON public.companies FOR INSERT
TO authenticated WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "companies_update_own" ON public.companies;
CREATE POLICY "companies_update_own" ON public.companies FOR UPDATE
TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "companies_delete_own" ON public.companies;
CREATE POLICY "companies_delete_own" ON public.companies FOR DELETE
TO authenticated USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "companies_admin_all" ON public.companies;
CREATE POLICY "companies_admin_all" ON public.companies FOR ALL
TO authenticated USING (is_platform_admin()) WITH CHECK (is_platform_admin());
