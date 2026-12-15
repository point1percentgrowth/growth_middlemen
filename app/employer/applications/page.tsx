'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileText, Star, CalendarClock, Mail, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { APPLICATION_STATUS_LABELS, timeAgo } from '@/lib/format';
import type { Application, ApplicationStatus } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { APPLICATION_STATUS_LABELS, timeAgo } from '@/lib/format';
import type { Application, ApplicationStatus } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

type AppRow = Application & {
  jobs: { title: string; company_id: string } | null;
  users: { full_name: string; email: string } | null;
};

const STATUS_OPTIONS: ApplicationStatus[] = [
  'applied', 'under_review', 'shortlisted', 'interview', 'selected', 'rejected',
];

export default function EmployerApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [reviewApp, setReviewApp] = useState<AppRow | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/employer/applications'); return; }
    if (user.role !== 'employer') { router.push('/dashboard'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const { data: comp } = await postgres.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
      if (!comp) { setLoading(false); return; }
      const { data: jobs } = await postgres.from('jobs').select('id').eq('company_id', comp.id);
      const jobIds = (jobs || []).map((j) => j.id);
      if (jobIds.length === 0) { setLoading(false); return; }
      const { data } = await postgres
=======
    const supabase = createClient();
    (async () => {
      const { data: comp } = await supabase.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
      if (!comp) { setLoading(false); return; }
      const { data: jobs } = await supabase.from('jobs').select('id').eq('company_id', comp.id);
      const jobIds = (jobs || []).map((j) => j.id);
      if (jobIds.length === 0) { setLoading(false); return; }
      const { data } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
        .from('applications')
        .select('*, jobs(title, company_id), users!applications_seeker_id_fkey(full_name, email)')
        .in('job_id', jobIds)
        .order('created_at', { ascending: false });
      setApps((data as AppRow[]) || []);
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  async function updateStatus(app: AppRow, status: ApplicationStatus) {
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres
=======
    const supabase = createClient();
    const { error } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('applications')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', app.id);
    if (error) {
      toast({ title: 'Could not update status', variant: 'destructive' });
      return;
    }
<<<<<<< HEAD
    await postgres.from('notifications').insert({
=======
    await supabase.from('notifications').insert({
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      user_id: app.seeker_id,
      title: `Application ${APPLICATION_STATUS_LABELS[status].toLowerCase()}`,
      body: `Your application for ${app.jobs?.title || 'a job'} moved to ${APPLICATION_STATUS_LABELS[status]}.`,
      type: 'application',
      link: '/dashboard/applications',
    });
    setApps((list) => list.map((a) => (a.id === app.id ? { ...a, status } : a)));
    toast({ title: `Candidate marked as ${APPLICATION_STATUS_LABELS[status].toLowerCase()}` });
  }

  async function scheduleInterview() {
    if (!reviewApp || !scheduleDate) return;
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres.from('interviews').insert({
=======
    const supabase = createClient();
    const { error } = await supabase.from('interviews').insert({
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      application_id: reviewApp.id,
      scheduled_at: new Date(scheduleDate).toISOString(),
      stage: 'First interview',
      notes: notes || null,
    });
    if (error) {
      toast({ title: 'Could not schedule interview', variant: 'destructive' });
      return;
    }
    await updateStatus(reviewApp, 'interview');
    setReviewApp(null);
    setScheduleDate('');
    setNotes('');
    toast({ title: 'Interview scheduled and candidate notified' });
  }

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  const filtered = filter === 'all' ? apps : apps.filter((a) => a.status === filter);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">Applications</h1>
            <p className="mt-1 text-muted-foreground">Review candidates and move them through your pipeline.</p>
            <div className="mt-4">
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-48"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All applications</SelectItem>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s} value={s}>{APPLICATION_STATUS_LABELS[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-muted" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-medium">No applications here yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Candidates who apply to your jobs will appear in this list.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
              <ul className="divide-y">
                {filtered.map((app) => (
                  <li key={app.id} className="flex flex-wrap items-center gap-4 p-5">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{app.users?.full_name || 'Candidate'}</p>
                      <p className="text-sm text-muted-foreground">
                        {app.jobs?.title || 'Job'} · applied {timeAgo(app.created_at)}
                      </p>
                    </div>
                    <Select value={app.status} onValueChange={(v) => updateStatus(app, v as ApplicationStatus)}>
                      <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s}>{APPLICATION_STATUS_LABELS[s]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button variant="outline" size="sm" onClick={() => setReviewApp(app)}>
                      Review
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </main>

      <Dialog open={!!reviewApp} onOpenChange={(open) => !open && setReviewApp(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{reviewApp?.users?.full_name || 'Candidate'}</DialogTitle>
            <DialogDescription>
              Applied for {reviewApp?.jobs?.title} · {reviewApp?.users?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {reviewApp?.cover_letter && (
              <div>
                <Label>Cover note</Label>
                <p className="mt-2 rounded-lg bg-muted p-3 text-sm">{reviewApp.cover_letter}</p>
              </div>
            )}
            {reviewApp?.resume_url ? (
              <a href={reviewApp.resume_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                <FileText className="h-4 w-4" /> View candidate resume
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">No resume uploaded by this candidate.</p>
            )}
            <div>
              <Label>Schedule an interview</Label>
              <Input type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="mt-2" />
            </div>
            <div>
              <Label>Notes (optional)</Label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} className="mt-2" placeholder="Anything to prepare for the interview…" />
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => updateStatus(reviewApp!, 'shortlisted')}>
                  <Star className="mr-2 h-4 w-4" /> Shortlist
                </Button>
                <Button size="sm" variant="outline" onClick={() => updateStatus(reviewApp!, 'rejected')}>
                  <X className="mr-2 h-4 w-4" /> Reject
                </Button>
              </div>
              <Button size="sm" onClick={scheduleInterview} disabled={!scheduleDate}>
                <CalendarClock className="mr-2 h-4 w-4" /> Schedule interview
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
}
