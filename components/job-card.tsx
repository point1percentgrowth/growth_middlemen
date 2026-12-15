'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Bookmark, BookmarkCheck, MapPin, Clock, BadgeCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import type { JobWithCompany } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import type { JobWithCompany } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import {
  WORK_MODE_LABELS,
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  formatSalary,
  timeAgo,
  companyInitials,
} from '@/lib/format';

interface Props {
  job: JobWithCompany;
  saved?: boolean;
  onUnsave?: (jobId: string) => void;
  showDemoBadge?: boolean;
}

export function JobCard({ job, saved = false, onUnsave, showDemoBadge = true }: Props) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSaved, setIsSaved] = useState(saved);
  const [saving, setSaving] = useState(false);
  const company = job.companies;
  const salary = formatSalary(job.salary_min, job.salary_max);

  async function toggleSave() {
    if (!user) {
      toast({ title: 'Sign in to save jobs', description: 'Create a free account to bookmark opportunities.' });
      return;
    }
    if (user.role !== 'seeker') {
      toast({ title: 'Job saving is available for job seeker accounts' });
      return;
    }
    setSaving(true);
<<<<<<< HEAD
    const postgres = createClient();
    if (isSaved) {
      await postgres.from('saved_jobs').delete().eq('job_id', job.id).eq('seeker_id', user.id);
      setIsSaved(false);
      onUnsave?.(job.id);
    } else {
      const { error } = await postgres
=======
    const supabase = createClient();
    if (isSaved) {
      await supabase.from('saved_jobs').delete().eq('job_id', job.id).eq('seeker_id', user.id);
      setIsSaved(false);
      onUnsave?.(job.id);
    } else {
      const { error } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
        .from('saved_jobs')
        .insert({ job_id: job.id, seeker_id: user.id });
      if (error) {
        toast({ title: 'Could not save job', description: 'Please try again.', variant: 'destructive' });
      } else {
        setIsSaved(true);
      }
    }
    setSaving(false);
  }

  return (
    <div className="group relative flex flex-col gap-4 rounded-xl border bg-card p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:flex-row sm:items-start">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-sm font-bold text-primary">
        {company?.logo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
        ) : (
          companyInitials(company?.name || '?')
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/jobs/${job.id}`}
            className="font-semibold text-foreground transition-colors hover:text-primary"
          >
            {job.title}
          </Link>
          {showDemoBadge && job.is_demo && (
            <Badge variant="outline" className="text-[10px] uppercase tracking-wide text-muted-foreground">
              Demo
            </Badge>
          )}
        </div>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
          {company?.name || 'Unknown company'}
          {company?.is_verified && <BadgeCheck className="h-3.5 w-3.5 text-primary" />}
          <span aria-hidden>·</span>
          <MapPin className="h-3.5 w-3.5" />
          {job.location}
          {job.work_mode && (
            <>
              <span aria-hidden>·</span>
              {WORK_MODE_LABELS[job.work_mode]}
            </>
          )}
        </p>

        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{job.description}</p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {job.employment_type && (
            <Badge variant="secondary">{EMPLOYMENT_TYPE_LABELS[job.employment_type]}</Badge>
          )}
          {job.experience_level && (
            <Badge variant="secondary">{EXPERIENCE_LEVEL_LABELS[job.experience_level]}</Badge>
          )}
          {salary && <Badge variant="outline" className="font-medium text-primary">{salary}</Badge>}
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-start">
        <button
          onClick={toggleSave}
          disabled={saving}
          aria-label={isSaved ? 'Remove from saved jobs' : 'Save job'}
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-primary disabled:opacity-50"
        >
          {isSaved ? (
            <BookmarkCheck className="h-5 w-5 text-primary" />
          ) : (
            <Bookmark className="h-5 w-5" />
          )}
        </button>
        <div className="flex flex-col items-end gap-2">
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Clock className="h-3 w-3" />
            {timeAgo(job.created_at)}
          </span>
          <Button size="sm" asChild>
            <Link href={`/jobs/${job.id}`}>Apply Now</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
