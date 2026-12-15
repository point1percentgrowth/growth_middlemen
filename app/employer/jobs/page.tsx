'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, MoreHorizontal, PauseCircle, PlayCircle, Trash2, Pencil, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { JobStatusBadge } from '@/components/status-badges';
import { useToast } from '@/hooks/use-toast';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { timeAgo } from '@/lib/format';
import type { Job } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { timeAgo } from '@/lib/format';
import type { Job } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

export default function ManageJobsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/employer/jobs'); return; }
    if (user.role !== 'employer') { router.push('/dashboard'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const { data: comp } = await postgres.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
      if (!comp) { setLoading(false); return; }
      const { data } = await postgres
=======
    const supabase = createClient();
    (async () => {
      const { data: comp } = await supabase.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
      if (!comp) { setLoading(false); return; }
      const { data } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
        .from('jobs')
        .select('*')
        .eq('company_id', comp.id)
        .order('created_at', { ascending: false });
      setJobs((data as Job[]) || []);
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  async function setJobStatus(job: Job, status: Job['status']) {
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres.from('jobs').update({ status }).eq('id', job.id);
=======
    const supabase = createClient();
    const { error } = await supabase.from('jobs').update({ status }).eq('id', job.id);
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    if (error) {
      toast({ title: 'Could not update job', variant: 'destructive' });
      return;
    }
    setJobs((js) => js.map((j) => (j.id === job.id ? { ...j, status } : j)));
    toast({ title: `Job ${status === 'open' ? 'published' : status}` });
  }

  async function handleDelete() {
    if (!deleteTarget) return;
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres.from('jobs').delete().eq('id', deleteTarget.id);
=======
    const supabase = createClient();
    const { error } = await supabase.from('jobs').delete().eq('id', deleteTarget.id);
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    if (error) {
      toast({ title: 'Could not delete job', variant: 'destructive' });
      return;
    }
    setJobs((js) => js.filter((j) => j.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast({ title: 'Job deleted' });
  }

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">Manage Jobs</h1>
                <p className="mt-1 text-muted-foreground">Publish, pause, or edit your job listings.</p>
              </div>
              <Button asChild>
                <Link href="/employer/jobs/new"><Plus className="mr-2 h-4 w-4" /> Post a Job</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <p className="font-medium">No jobs posted yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Publish your first opening to start receiving applications.</p>
              <Button className="mt-4" asChild><Link href="/employer/jobs/new">Post a Job</Link></Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
              <ul className="divide-y">
                {jobs.map((job) => (
                  <li key={job.id} className="flex flex-wrap items-center gap-4 p-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Link href={`/jobs/${job.id}`} className="font-semibold hover:text-primary">{job.title}</Link>
                        <JobStatusBadge status={job.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Posted {timeAgo(job.created_at)} · <Eye className="inline h-3 w-3" /> {job.views} views · {job.location || 'Anywhere'}
                      </p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm"><MoreHorizontal className="h-4 w-4" /></Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/employer/jobs/${job.id}/edit`}><Pencil className="mr-2 h-4 w-4" /> Edit</Link>
                        </DropdownMenuItem>
                        {job.status === 'open' ? (
                          <DropdownMenuItem onClick={() => setJobStatus(job, 'paused')}>
                            <PauseCircle className="mr-2 h-4 w-4" /> Pause
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem onClick={() => setJobStatus(job, 'open')}>
                            <PlayCircle className="mr-2 h-4 w-4" /> Publish
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem onClick={() => setDeleteTarget(job)} className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this job posting?</AlertDialogTitle>
            <AlertDialogDescription>
              “{deleteTarget?.title}” and all of its applications will be permanently removed. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Footer />
    </div>
  );
}
