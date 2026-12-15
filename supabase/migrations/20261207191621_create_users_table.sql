/*
# Create users table (no policies yet)

1. New Tables
- `users`: public extension of auth.users. Stores role ('seeker' | 'employer' | 'admin'),
  full name, and avatar URL. id = auth.users.id.
2. Security
- RLS enabled; policies added in a follow-up migration after helper functions exist.
- SELECT, INSERT, UPDATE granted to authenticated.
*/

CREATE TABLE IF NOT EXISTS public.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid() REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  full_name text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'seeker' CHECK (role IN ('seeker','employer','admin')),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
