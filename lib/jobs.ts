'use client';

import { createClient } from '@/lib/supabase/client';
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
  const supabase = createClient();
  let query = supabase
    .from('jobs')
    .select('*, companies(*)')
    .eq('status', 'open');

  if (filters.q) {
    query = query.or(`title.ilike.%${filters.q}%,description.ilike.%${filters.q}%`);
  }
  if (filters.location) {
    query = query.ilike('location', `%${filters.location}%`);
  }
  if (filters.category) query = query.eq('category', filters.category);
  if (filters.work_mode) query = query.eq('work_mode', filters.work_mode);
  if (filters.employment_type) query = query.eq('employment_type', filters.employment_type);
  if (filters.experience_level) query = query.eq('experience_level', filters.experience_level);
  if (filters.min_salary) query = query.gte('salary_max', Number(filters.min_salary));
  if (filters.posted_within) {
    const days = Number(filters.posted_within);
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    query = query.gte('created_at', since);
  }

  switch (filters.sort) {
    case 'salary':
      query = query.order('salary_max', { ascending: false, nullsFirst: false });
      break;
    case 'relevance':
      query = query.order('views', { ascending: false });
      break;
    default:
      query = query.order('created_at', { ascending: false });
  }

  const { data, error } = await query.limit(60);
  if (error) throw error;
  return (data as JobWithCompany[]) || [];
}

export async function fetchJob(id: string): Promise<JobWithCompany | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('jobs')
    .select('*, companies(*)')
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return (data as JobWithCompany) || null;
}
