import type { JobWithCompany } from '@/lib/supabase/types';

export interface JobFilters {
  q?: string;
  location?: string;
  category?: string;
  work_mode?: string;
  employment_type?: string;
  experience_level?: string;
  min_salary?: string;
  posted_within?: string;
  sort?: string;
}

export async function fetchJobs(filters: JobFilters = {}): Promise<JobWithCompany[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const response = await fetch(`/api/jobs?${params.toString()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error('Could not load jobs.');
  const result = await response.json();
  return result.jobs as JobWithCompany[];
}

export async function fetchJob(id: string): Promise<JobWithCompany | null> {
  const response = await fetch(`/api/jobs/${encodeURIComponent(id)}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Could not load this job.');
  const result = await response.json();
  return result.job as JobWithCompany;
}
