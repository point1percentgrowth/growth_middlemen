/*
# Jobs, applications, saved_jobs, notifications, interviews, reports

1. New Tables
- `jobs`: job openings (title, description, responsibilities, skills, qualifications,
  category, location, work mode, employment type, experience level, salary range,
  deadline, status draft/open/paused/closed, view count, is_demo flag, demo_key).
- `applications`: seeker applications with status workflow
  (applied/under_review/shortlisted/interview/selected/rejected), cover letter,
  resume URL, employer notes.
- `saved_jobs`: seeker bookmarks of jobs.
- `notifications`: per-user notifications (title, body, type, read flag, link).
- `interviews`: interviews scheduled for an application.
- `reports`: user-submitted moderation reports.
2. Security
- jobs: everyone (authenticated) reads; owner-company writes; admin all.
- applications: seeker reads own + recruiter reads for own company's jobs (via
  EXISTS on jobs.company ownership); seekers insert own; recruiters and seekers
  update; seekers delete own; admin all.
- saved_jobs: owner-only select/insert/delete.
- notifications: owner-only select/update/delete; any authenticated user may insert.
- interviews: participants read; owning company writes.
- reports: any authenticated user inserts own; admins read/update.
*/

-- ============ jobs ============
CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  responsibilities text,
  skills text,
  qualifications text,
  category text,
  location text,
  work_mode text CHECK (work_mode IN ('remote','hybrid','onsite')),
  employment_type text CHECK (employment_type IN ('full-time','part-time','internship','freelance','contract')),
  experience_level text CHECK (experience_level IN ('entry','mid','senior','lead')),
  salary_min numeric,
  salary_max numeric,
  application_deadline date,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('draft','open','paused','closed')),
  views int NOT NULL DEFAULT 0,
  is_demo boolean NOT NULL DEFAULT false,
  demo_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_jobs_company ON public.jobs(company_id);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON public.jobs(status);
CREATE INDEX IF NOT EXISTS idx_jobs_category ON public.jobs(category);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO authenticated;

DROP POLICY IF EXISTS "jobs_read" ON public.jobs;
CREATE POLICY "jobs_read" ON public.jobs FOR SELECT
TO authenticated USING (true);

DROP POLICY IF EXISTS "jobs_insert_own_company" ON public.jobs;
CREATE POLICY "jobs_insert_own_company" ON public.jobs FOR INSERT
TO authenticated WITH CHECK (owns_company(company_id));

DROP POLICY IF EXISTS "jobs_update_own_company" ON public.jobs;
CREATE POLICY "jobs_update_own_company" ON public.jobs FOR UPDATE
TO authenticated USING (owns_company(company_id)) WITH CHECK (owns_company(company_id));

DROP POLICY IF EXISTS "jobs_delete_own_company" ON public.jobs;
CREATE POLICY "jobs_delete_own_company" ON public.jobs FOR DELETE
TO authenticated USING (owns_company(company_id));

DROP POLICY IF EXISTS "jobs_admin_all" ON public.jobs;
CREATE POLICY "jobs_admin_all" ON public.jobs FOR ALL
TO authenticated USING (is_platform_admin()) WITH CHECK (is_platform_admin());

-- ============ applications ============
CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  seeker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE,
  cover_letter text,
  resume_url text,
  status text NOT NULL DEFAULT 'applied' CHECK (status IN ('applied','under_review','shortlisted','interview','selected','rejected')),
  employer_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, seeker_id)
);
ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_applications_job ON public.applications(job_id);
CREATE INDEX IF NOT EXISTS idx_applications_seeker ON public.applications(seeker_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO authenticated;

DROP POLICY IF EXISTS "applications_read_own" ON public.applications;
CREATE POLICY "applications_read_own" ON public.applications FOR SELECT
TO authenticated
USING (
  auth.uid() = seeker_id
  OR EXISTS (SELECT 1 FROM public.jobs j WHERE j.id = job_id AND owns_company(j.company_id))
  OR is_platform_admin()
);

DROP POLICY IF EXISTS "applications_insert_own" ON public.applications;
CREATE POLICY "applications_insert_own" ON public.applications FOR INSERT
TO authenticated WITH CHECK (auth.uid() = seeker_id);

DROP POLICY IF EXISTS "applications_update_seeker" ON public.applications;
CREATE POLICY "applications_update_seeker" ON public.applications FOR UPDATE
TO authenticated
USING (auth.uid() = seeker_id OR is_platform_admin()) WITH CHECK (true);

DROP POLICY IF EXISTS "applications_update_recruiter" ON public.applications;
CREATE POLICY "applications_update_recruiter" ON public.applications FOR UPDATE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.jobs j WHERE j.id = job_id AND owns_company(j.company_id))
) WITH CHECK (true);

DROP POLICY IF EXISTS "applications_delete_own" ON public.applications;
CREATE POLICY "applications_delete_own" ON public.applications FOR DELETE
TO authenticated USING (auth.uid() = seeker_id OR is_platform_admin());

-- ============ saved_jobs ============
CREATE TABLE IF NOT EXISTS public.saved_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  seeker_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, seeker_id)
);
ALTER TABLE public.saved_jobs ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, DELETE ON public.saved_jobs TO authenticated;

DROP POLICY IF EXISTS "saved_jobs_read_own" ON public.saved_jobs;
CREATE POLICY "saved_jobs_read_own" ON public.saved_jobs FOR SELECT
TO authenticated USING (auth.uid() = seeker_id);

DROP POLICY IF EXISTS "saved_jobs_insert_own" ON public.saved_jobs;
CREATE POLICY "saved_jobs_insert_own" ON public.saved_jobs FOR INSERT
TO authenticated WITH CHECK (auth.uid() = seeker_id);

DROP POLICY IF EXISTS "saved_jobs_delete_own" ON public.saved_jobs;
CREATE POLICY "saved_jobs_delete_own" ON public.saved_jobs FOR DELETE
TO authenticated USING (auth.uid() = seeker_id);

-- ============ notifications ============
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text,
  type text,
  link text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO authenticated;

DROP POLICY IF EXISTS "notifications_own_select" ON public.notifications;
CREATE POLICY "notifications_own_select" ON public.notifications FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_own_update" ON public.notifications;
CREATE POLICY "notifications_own_update" ON public.notifications FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_own_delete" ON public.notifications;
CREATE POLICY "notifications_own_delete" ON public.notifications FOR DELETE
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_system_insert" ON public.notifications;
CREATE POLICY "notifications_system_insert" ON public.notifications FOR INSERT
TO authenticated WITH CHECK (true);

-- ============ interviews ============
CREATE TABLE IF NOT EXISTS public.interviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  scheduled_at timestamptz NOT NULL,
  stage text,
  meeting_link text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.interviews TO authenticated;

DROP POLICY IF EXISTS "interviews_read_participants" ON public.interviews;
CREATE POLICY "interviews_read_participants" ON public.interviews FOR SELECT
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.applications a WHERE a.id = application_id AND a.seeker_id = auth.uid())
  OR is_platform_admin()
);

DROP POLICY IF EXISTS "interviews_read_recruiter" ON public.interviews;
CREATE POLICY "interviews_read_recruiter" ON public.interviews FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.id = application_id AND owns_company(j.company_id)
  )
);

DROP POLICY IF EXISTS "interviews_write_recruiter" ON public.interviews;
CREATE POLICY "interviews_write_recruiter" ON public.interviews FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.id = application_id AND owns_company(j.company_id)
  )
  OR is_platform_admin()
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.id = application_id AND owns_company(j.company_id)
  )
  OR is_platform_admin()
);

-- ============ reports ============
CREATE TABLE IF NOT EXISTS public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES public.users(id) ON DELETE CASCADE,
  target_type text NOT NULL CHECK (target_type IN ('job','company','user')),
  target_id uuid NOT NULL,
  reason text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','resolved','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT ON public.reports TO authenticated;

DROP POLICY IF EXISTS "reports_insert_own" ON public.reports;
CREATE POLICY "reports_insert_own" ON public.reports FOR INSERT
TO authenticated WITH CHECK (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "reports_admin_read" ON public.reports;
CREATE POLICY "reports_admin_read" ON public.reports FOR SELECT
TO authenticated USING (is_platform_admin());

DROP POLICY IF EXISTS "reports_reporter_read_own" ON public.reports;
CREATE POLICY "reports_reporter_read_own" ON public.reports FOR SELECT
TO authenticated USING (auth.uid() = reporter_id);

DROP POLICY IF EXISTS "reports_admin_update" ON public.reports;
CREATE POLICY "reports_admin_update" ON public.reports FOR UPDATE
TO authenticated USING (is_platform_admin()) WITH CHECK (is_platform_admin());
