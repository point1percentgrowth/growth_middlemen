-- PostgreSQL equivalent of the former hosted-auth schema.
-- Authentication is owned by this database: users.password_hash stores the
-- application password hash and users.role represents seeker, employer, or admin.

-- Keep recruiter memberships equivalent to the previous schema: one recruiter
-- may be associated with more than one company, but not twice with the same one.
ALTER TABLE IF EXISTS recruiter_profiles
  DROP CONSTRAINT IF EXISTS recruiter_profiles_user_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS recruiter_profiles_user_company_key
  ON recruiter_profiles(user_id, company_id);

CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_companies_owner ON companies(owner_id);
CREATE INDEX IF NOT EXISTS idx_recruiter_profiles_company ON recruiter_profiles(company_id);
CREATE INDEX IF NOT EXISTS idx_seeker_profiles_user ON job_seeker_profiles(user_id);

-- PostgreSQL-native equivalents of the old admin and company-owner helpers.
-- The application API still performs authorization using the signed session;
-- these functions are available for trusted SQL jobs and future database code.
CREATE OR REPLACE FUNCTION is_platform_admin(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE id = p_user_id AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION owns_company(p_user_id uuid, p_company_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM companies
    WHERE id = p_company_id AND owner_id = p_user_id
  );
$$;
