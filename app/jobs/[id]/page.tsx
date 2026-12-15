'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MapPin, Clock, Briefcase, GraduationCap, CheckCircle2,
  BadgeCheck, Globe, CalendarDays, Send,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { JobCard } from '@/components/job-card';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import { fetchJob, fetchJobs } from '@/lib/jobs';
import {
  WORK_MODE_LABELS, EMPLOYMENT_TYPE_LABELS, EXPERIENCE_LEVEL_LABELS,
  formatSalary, companyInitials,
} from '@/lib/format';
<<<<<<< HEAD
import type { JobWithCompany } from '@/lib/types';
=======
import type { JobWithCompany } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

export default function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user } = useAuth();
  const { toast } = useToast();
  const [job, setJob] = useState<JobWithCompany | null>(null);
  const [similar, setSimilar] = useState<JobWithCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [applying, setApplying] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchJob(id).then((data) => {
      setJob(data);
      if (data) {
        fetchJobs({ category: data.category || '' })
          .then((jobs) => setSimilar(jobs.filter((j) => j.id !== id).slice(0, 3)))
          .catch(() => {});
        if (user?.role === 'seeker') {
          createClient()
            .from('applications')
            .select('id')
            .eq('job_id', id)
            .eq('seeker_id', user.id)
            .maybeSingle()
            .then(({ data: app }) => setAlreadyApplied(!!app));
        }
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id, user]);

  async function submitApplication() {
    if (!user || !job) return;
    setApplying(true);
<<<<<<< HEAD
    const postgres = createClient();
    const { data: profile } = await postgres
=======
    const supabase = createClient();
    const { data: profile } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('job_seeker_profiles')
      .select('resume_url')
      .eq('user_id', user.id)
      .maybeSingle();

<<<<<<< HEAD
    const { error } = await postgres.from('applications').insert({
=======
    const { error } = await supabase.from('applications').insert({
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      job_id: job.id,
      seeker_id: user.id,
      cover_letter: coverLetter || null,
      resume_url: profile?.resume_url || null,
    });
    setApplying(false);
    if (error) {
      toast({
        title: 'Could not submit application',
        description: error.message.includes('duplicate')
          ? 'You have already applied to this job.'
          : 'Please try again.',
        variant: 'destructive',
      });
      return;
    }
<<<<<<< HEAD
=======
    await supabase.from('jobs').update({ views: job.views + 1 }).eq('id', job.id);
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    setAlreadyApplied(true);
    setApplyOpen(false);
    toast({ title: 'Application submitted', description: `${job.title} — the hiring team will review your profile.` });
  }

  const company = job?.companies;
  const salary = job ? formatSalary(job.salary_min, job.salary_max) : null;
  const skills = job?.skills?.split(',').map((s) => s.trim()).filter(Boolean) || [];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
            <div className="h-64 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : !job ? (
          <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
            <h1 className="text-2xl font-bold">Job not found</h1>
            <p className="mt-2 text-muted-foreground">This listing may have been removed or the link is incorrect.</p>
            <Button className="mt-6" asChild><Link href="/jobs">Browse all jobs</Link></Button>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
            <div className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-muted text-lg font-bold text-primary">
                  {company?.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
                  ) : (
                    companyInitials(company?.name || '?')
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold sm:text-3xl">{job.title}</h1>
                    {job.is_demo && <Badge variant="outline" className="text-[10px] uppercase text-muted-foreground">Demo</Badge>}
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                    <Link href={`/companies/${company?.id}`} className="flex items-center gap-1 font-medium text-foreground hover:text-primary">
                      {company?.name}
                      {company?.is_verified && <BadgeCheck className="h-4 w-4 text-primary" />}
                    </Link>
                    <span aria-hidden>·</span>
                    <MapPin className="h-4 w-4" /> {job.location}
                    {job.work_mode && (<><span aria-hidden>·</span><Globe className="h-4 w-4" /> {WORK_MODE_LABELS[job.work_mode]}</>)}
                    <span aria-hidden>·</span>
                    <Clock className="h-4 w-4" /> Posted {new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job.employment_type && <Badge variant="secondary">{EMPLOYMENT_TYPE_LABELS[job.employment_type]}</Badge>}
                    {job.experience_level && <Badge variant="secondary">{EXPERIENCE_LEVEL_LABELS[job.experience_level]}</Badge>}
                    {salary && <Badge variant="outline" className="border-primary/30 font-medium text-primary">{salary} / year</Badge>}
                    {job.application_deadline && (
                      <Badge variant="outline" className="gap-1">
                        <CalendarDays className="h-3 w-3" /> Apply by {new Date(job.application_deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6 border-t pt-6">
                {alreadyApplied ? (
                  <Button size="lg" disabled className="w-full sm:w-auto">
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Application submitted
                  </Button>
                ) : (
                  <Button size="lg" onClick={() => {
                    if (!user) {
                      toast({ title: 'Sign in to apply', description: 'Create a free seeker account to apply for this role.' });
                      return;
                    }
                    if (user.role !== 'seeker') {
                      toast({ title: 'Applications are for job seeker accounts' });
                      return;
                    }
                    setApplyOpen(true);
                  }}>
                    Apply Now <Send className="ml-2 h-4 w-4" />
                  </Button>
                )}
                {!user && <p className="mt-2 text-xs text-muted-foreground">You will be asked to sign in as a job seeker to apply.</p>}
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                  <h2 className="text-lg font-semibold">About this role</h2>
                  <p className="mt-4 whitespace-pre-line leading-relaxed text-foreground/90">{job.description}</p>
                  {job.responsibilities && (
                    <>
                      <h3 className="mt-8 font-semibold">Responsibilities</h3>
                      <ul className="mt-3 space-y-2">
                        {job.responsibilities.split('. ').filter(Boolean).map((r, i) => (
                          <li key={i} className="flex gap-2 text-sm text-foreground/90">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {r.endsWith('.') ? r : `${r}.`}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {skills.length > 0 && (
                    <>
                      <h3 className="mt-8 font-semibold">Required skills</h3>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {skills.map((s) => <Badge key={s} variant="secondary">{s}</Badge>)}
                      </div>
                    </>
                  )}
                  {job.qualifications && (
                    <>
                      <h3 className="mt-8 flex items-center gap-2 font-semibold">
                        <GraduationCap className="h-4 w-4 text-primary" /> Qualifications
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-foreground/90">{job.qualifications}</p>
                    </>
                  )}
                </section>
              </div>

              <div className="space-y-6">
                {company && (
                  <section className="rounded-2xl border bg-card p-6 shadow-sm">
                    <h2 className="font-semibold">About {company.name}</h2>
                    <p className="mt-3 line-clamp-6 text-sm text-muted-foreground">{company.description}</p>
                    <dl className="mt-4 space-y-2 text-sm">
                      {company.industry && <div className="flex gap-2"><dt className="text-muted-foreground">Industry</dt><dd className="ml-auto font-medium">{company.industry}</dd></div>}
                      {company.size && <div className="flex gap-2"><dt className="text-muted-foreground">Company size</dt><dd className="ml-auto font-medium">{company.size}</dd></div>}
                      {company.location && <div className="flex gap-2"><dt className="text-muted-foreground">Headquarters</dt><dd className="ml-auto font-medium">{company.location}</dd></div>}
                    </dl>
                    <Button variant="outline" className="mt-4 w-full" asChild>
                      <Link href={`/companies/${company.id}`}>View company profile</Link>
                    </Button>
                  </section>
                )}
              </div>
            </div>

            {similar.length > 0 && (
              <section className="mt-12">
                <h2 className="text-xl font-bold">Similar jobs</h2>
                <div className="mt-4 grid gap-4">
                  {similar.map((j) => <JobCard key={j.id} job={j} showDemoBadge={false} />)}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      <Dialog open={applyOpen} onOpenChange={setApplyOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Apply to {job?.title}</DialogTitle>
            <DialogDescription>
              Your profile and resume are sent with this application. Adding a note is optional.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="cover">Cover note (optional)</Label>
              <Textarea
                id="cover"
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={5}
                placeholder="Briefly tell the hiring team why you are a great fit…"
                className="mt-2"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Your uploaded resume from your dashboard profile will be attached automatically.
              {job?.is_demo && ' Note: this is a demo listing used for preview purposes.'}
            </p>
            <Button className="w-full" onClick={submitApplication} disabled={applying}>
              {applying ? 'Submitting…' : 'Submit application'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
}
