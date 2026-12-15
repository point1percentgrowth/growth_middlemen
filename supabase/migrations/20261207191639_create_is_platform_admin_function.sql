/*
# RLS helper function: is_platform_admin

1. New Functions
- `is_platform_admin()`: true when caller (from public.users) has role 'admin'.
  SECURITY DEFINER so policies can check roles without recursive RLS on users.
2. Security
- EXECUTE revoked from PUBLIC and anon; granted to authenticated only.
*/
CREATE OR REPLACE FUNCTION public.is_platform_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_platform_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_platform_admin() TO authenticated;
