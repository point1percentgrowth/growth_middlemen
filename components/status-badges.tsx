import { Badge } from '@/components/ui/badge';
<<<<<<< HEAD
import type { ApplicationStatus, JobStatus } from '@/lib/types';
=======
import type { ApplicationStatus, JobStatus } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import { APPLICATION_STATUS_LABELS } from '@/lib/format';

const APPLICATION_STYLES: Record<ApplicationStatus, string> = {
  applied: 'bg-blue-50 text-blue-700 border-blue-200',
  under_review: 'bg-amber-50 text-amber-700 border-amber-200',
  shortlisted: 'bg-violet-50 text-violet-700 border-violet-200',
  interview: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  selected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <Badge variant="outline" className={APPLICATION_STYLES[status]}>
      {APPLICATION_STATUS_LABELS[status]}
    </Badge>
  );
}

const JOB_STATUS_STYLES: Record<JobStatus, string> = {
  draft: 'bg-muted text-muted-foreground border-border',
  open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paused: 'bg-amber-50 text-amber-700 border-amber-200',
  closed: 'bg-red-50 text-red-700 border-red-200',
};

export function JobStatusBadge({ status }: { status: JobStatus }) {
  return (
    <Badge variant="outline" className={`${JOB_STATUS_STYLES[status]} capitalize`}>
      {status}
    </Badge>
  );
}
