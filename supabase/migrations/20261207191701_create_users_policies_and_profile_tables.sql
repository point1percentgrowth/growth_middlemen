/*
# Users policies + recruiter and seeker profile tables

1. Modified Tables
- `users`: adds the four RLS policies (self select/insert/update, admin all).
2. New Tables
- `recruiter_profiles`: links a recruiter user to a company, with job title.
- `job_seeker_profiles`: headline, summary, resume URL, experience level, education,
  portfolio/LinkedIn links, preferred role/industry/employment type/location,
  availability, years of experience.
- `candidate_skills`: skills attached to a seeker profile.
3. Security
- recruiter_profiles: owner-only CRUD.
- job_seeker_profiles: everyone (authenticated) reads; owner-only writes.
- candidate_skills: everyone reads; owner-only writes.
*/

-- users policies (is_platform_admin now exists)
DROP POLICY IF EXISTS "users_select_self_or_admin" ON public.users;
CREATE POLICY "users_select_self_or_admin" ON public.users FOR SELECT
TO authenticated
USING (auth.uid() = id OR is_platform_admin());

DROP POLICY IF EXISTS "users_insert_self" ON public.users;
CREATE POLICY "users_insert_self" ON public.users FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id AND role <> 'admin');

DROP POLICY IF EXISTS "users_update_self" ON public.users;
CREATE POLICY "users_update_self" ON public.users FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "users_admin_all" ON public.users;
CREATE POLICY "users_admin_all" ON public.users FOR ALL
TO authenticated USING (is_platform_admin()) WITH CHECK (is_platform_admin());

-- recruiter_profiles
CREATE TABLE IF NOT EXISTS public.recruiter_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  job_title text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, company_id)
);
ALTER TABLE public.recruiter_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recruiter_profiles TO authenticated;

DROP POLICY IF EXISTS "recruiter_profiles_own" ON public.recruiter_profiles;
CREATE POLICY "recruiter_profiles_own" ON public.recruiter_profiles FOR ALL
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- job_seeker_profiles
CREATE TABLE IF NOT EXISTS public.job_seeker_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE UNIQUE,
  headline text,
  summary text,
  resume_url text,
  experience_level text,
  education text,
  portfolio_url text,
  linkedin_url text,
  preferred_role text,
  preferred_industry text,
  preferred_employment_type text,
  preferred_location_type text,
  availability text,
  years_experience int,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.job_seeker_profiles ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_seeker_profiles TO authenticated;

DROP POLICY IF EXISTS "seeker_profiles_read" ON public.job_seeker_profiles;
CREATE POLICY "seeker_profiles_read" ON public.job_seeker_profiles FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "seeker_profiles_write_own" ON public.job_seeker_profiles;
CREATE POLICY "seeker_profiles_write_own" ON public.job_seeker_profiles FOR ALL
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- candidate_skills
CREATE TABLE IF NOT EXISTS public.candidate_skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seeker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.job_seeker_profiles(user_id) ON DELETE CASCADE,
  skill text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (seeker_id, skill)
);
ALTER TABLE public.candidate_skills ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.candidate_skills TO authenticated;

DROP POLICY IF EXISTS "candidate_skills_read" ON public.candidate_skills;
CREATE POLICY "candidate_skills_read" ON public.candidate_skills FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "candidate_skills_write_own" ON public.candidate_skills;
CREATE POLICY "candidate_skills_write_own" ON public.candidate_skills FOR ALL
TO authenticated USING (auth.uid() = seeker_id) WITH CHECK (auth.uid() = seeker_id);
