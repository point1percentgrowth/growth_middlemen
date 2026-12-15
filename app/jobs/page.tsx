'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, MapPin, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { JobCard } from '@/components/job-card';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { fetchJobs, type JobFilters } from '@/lib/jobs';
import { JOB_CATEGORIES } from '@/lib/format';
<<<<<<< HEAD
import type { JobWithCompany } from '@/lib/types';
=======
import type { JobWithCompany } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'relevance', label: 'Most viewed' },
  { value: 'salary', label: 'Highest salary' },
];

export default function JobsPage() {
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<JobFilters>({
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    category: searchParams.get('category') || '',
    work_mode: searchParams.get('work_mode') || '',
    employment_type: searchParams.get('employment_type') || '',
    experience_level: searchParams.get('experience_level') || '',
    min_salary: searchParams.get('min_salary') || '',
    posted_within: searchParams.get('posted_within') || '',
    sort: 'newest',
  });
  const [jobs, setJobs] = useState<JobWithCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(async (f: JobFilters) => {
    setLoading(true);
    setError(null);
    try {
      setJobs(await fetchJobs(f));
    } catch {
<<<<<<< HEAD
      setError('Could not load jobs. Check the PostgreSQL connection and reload.');
=======
      setError('Could not load jobs. If the database is not connected yet, add your Supabase keys and reload.');
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const t = setTimeout(() => load(filters), 250);
    return () => clearTimeout(t);
  }, [filters, load]);

  function set(key: keyof JobFilters, value: string) {
    setFilters((f) => ({ ...f, [key]: value }));
  }

  function resetFilters() {
    setFilters({
      q: '', location: '', category: '', work_mode: '',
      employment_type: '', experience_level: '', min_salary: '',
      posted_within: '', sort: 'newest',
    });
  }

  const activeCount = [
    filters.category, filters.work_mode, filters.employment_type,
    filters.experience_level, filters.min_salary, filters.posted_within,
  ].filter(Boolean).length;

  const filterPanel = (
    <div className="space-y-5">
      <div>
        <label className="text-sm font-medium">Job title / keywords</label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={filters.q} onChange={(e) => set('q', e.target.value)} placeholder="e.g. product designer" className="pl-9" />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Location</label>
        <div className="relative mt-2">
          <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={filters.location} onChange={(e) => set('location', e.target.value)} placeholder="City or country" className="pl-9" />
        </div>
      </div>
      <div>
        <label className="text-sm font-medium">Work mode</label>
        <Select value={filters.work_mode || 'all'} onValueChange={(v) => set('work_mode', v === 'all' ? '' : v)}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any</SelectItem>
            <SelectItem value="remote">Remote</SelectItem>
            <SelectItem value="hybrid">Hybrid</SelectItem>
            <SelectItem value="onsite">On-site</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-medium">Employment type</label>
        <Select value={filters.employment_type || 'all'} onValueChange={(v) => set('employment_type', v === 'all' ? '' : v)}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any</SelectItem>
            <SelectItem value="full-time">Full-time</SelectItem>
            <SelectItem value="part-time">Part-time</SelectItem>
            <SelectItem value="internship">Internship</SelectItem>
            <SelectItem value="freelance">Freelance</SelectItem>
            <SelectItem value="contract">Contract</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-medium">Experience level</label>
        <Select value={filters.experience_level || 'all'} onValueChange={(v) => set('experience_level', v === 'all' ? '' : v)}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Any</SelectItem>
            <SelectItem value="entry">Entry level</SelectItem>
            <SelectItem value="mid">Mid level</SelectItem>
            <SelectItem value="senior">Senior level</SelectItem>
            <SelectItem value="lead">Lead / Manager</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-medium">Industry / category</label>
        <Select value={filters.category || 'all'} onValueChange={(v) => set('category', v === 'all' ? '' : v)}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All industries</SelectItem>
            {JOB_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-medium">Minimum salary</label>
        <Select value={filters.min_salary || 'any'} onValueChange={(v) => set('min_salary', v === 'any' ? '' : v)}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any salary</SelectItem>
            <SelectItem value="50000">$50k+</SelectItem>
            <SelectItem value="75000">$75k+</SelectItem>
            <SelectItem value="100000">$100k+</SelectItem>
            <SelectItem value="150000">$150k+</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label className="text-sm font-medium">Date posted</label>
        <Select value={filters.posted_within || 'any'} onValueChange={(v) => set('posted_within', v === 'any' ? '' : v)}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Any time</SelectItem>
            <SelectItem value="1">Last 24 hours</SelectItem>
            <SelectItem value="7">Last week</SelectItem>
            <SelectItem value="30">Last month</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {activeCount > 0 && (
        <Button variant="ghost" size="sm" onClick={resetFilters} className="w-full">
          <X className="mr-2 h-4 w-4" /> Clear all filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">Find your next role</h1>
            <p className="mt-1 text-muted-foreground">
              {loading ? 'Searching…' : `${jobs.length} open opportunit${jobs.length === 1 ? 'y' : 'ies'}`}
            </p>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <aside className="sticky top-24 hidden h-fit w-72 shrink-0 lg:block">
            <div className="rounded-xl border bg-card p-6">
              <h2 className="mb-4 flex items-center gap-2 font-semibold">
                <SlidersHorizontal className="h-4 w-4" /> Filters
                {activeCount > 0 && (
                  <span className="ml-auto flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                    {activeCount}
                  </span>
                )}
              </h2>
              {filterPanel}
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center justify-between gap-3">
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setShowFilters(!showFilters)}>
                <SlidersHorizontal className="mr-2 h-4 w-4" /> Filters
                {activeCount > 0 && <span className="ml-2 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{activeCount}</span>}
              </Button>
              <div className="ml-auto flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by</span>
                <Select value={filters.sort || 'newest'} onValueChange={(v) => set('sort', v)}>
                  <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {SORT_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {showFilters && (
              <div className="mb-6 rounded-xl border bg-card p-6 lg:hidden">
                {filterPanel}
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
                {error}
              </div>
            )}

            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-44 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : jobs.length === 0 && !error ? (
              <div className="rounded-xl border border-dashed p-12 text-center">
                <p className="font-medium">No jobs match your filters</p>
                <p className="mt-1 text-sm text-muted-foreground">Try widening your search or clearing some filters.</p>
                <Button variant="outline" size="sm" className="mt-4" onClick={resetFilters}>
                  Clear all filters
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
