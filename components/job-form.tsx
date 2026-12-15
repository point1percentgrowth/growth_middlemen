'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { JOB_CATEGORIES } from '@/lib/format';
import type { Job } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { JOB_CATEGORIES } from '@/lib/format';
import type { Job } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

interface Props {
  mode: 'new' | 'edit';
  jobId?: string;
}

export function JobForm({ mode, jobId }: Props) {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({
    title: '',
    description: '',
    responsibilities: '',
    skills: '',
    qualifications: '',
    category: '',
    location: '',
    work_mode: 'remote',
    employment_type: 'full-time',
    experience_level: 'mid',
    salary_min: '',
    salary_max: '',
    application_deadline: '',
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(mode === 'edit');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/employer/jobs/new'); return; }
    if (user.role !== 'employer') { router.push('/dashboard'); return; }

    if (mode === 'edit' && jobId) {
      createClient()
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .maybeSingle()
        .then(({ data }) => {
          const job = data as Job | null;
          if (job) {
            setForm({
              title: job.title,
              description: job.description,
              responsibilities: job.responsibilities || '',
              skills: job.skills || '',
              qualifications: job.qualifications || '',
              category: job.category || '',
              location: job.location || '',
              work_mode: job.work_mode || 'remote',
              employment_type: job.employment_type || 'full-time',
              experience_level: job.experience_level || 'mid',
              salary_min: job.salary_min ? String(job.salary_min) : '',
              salary_max: job.salary_max ? String(job.salary_max) : '',
              application_deadline: job.application_deadline || '',
            });
          }
          setLoading(false);
        });
    }
  }, [user, authLoading, router, mode, jobId]);

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    if (!form.title.trim() || !form.description.trim()) {
      toast({ title: 'Missing details', description: 'Job title and description are required.', variant: 'destructive' });
      return;
    }
    setSaving(true);
<<<<<<< HEAD
    const postgres = createClient();
    const { data: comp } = await postgres.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
=======
    const supabase = createClient();
    const { data: comp } = await supabase.from('companies').select('id').eq('owner_id', user.id).maybeSingle();
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    if (!comp) {
      toast({ title: 'Company profile needed', description: 'Set up your company profile first.', variant: 'destructive' });
      router.push('/employer/profile');
      return;
    }

    const payload = {
      company_id: comp.id,
      title: form.title.trim(),
      description: form.description.trim(),
      responsibilities: form.responsibilities || null,
      skills: form.skills || null,
      qualifications: form.qualifications || null,
      category: form.category || null,
      location: form.location || null,
      work_mode: form.work_mode as Job['work_mode'],
      employment_type: form.employment_type as Job['employment_type'],
      experience_level: form.experience_level as Job['experience_level'],
      salary_min: form.salary_min ? Number(form.salary_min) : null,
      salary_max: form.salary_max ? Number(form.salary_max) : null,
      application_deadline: form.application_deadline || null,
      status: 'open' as const,
    };

    let error;
    if (mode === 'edit' && jobId) {
<<<<<<< HEAD
      ({ error } = await postgres.from('jobs').update(payload).eq('id', jobId));
    } else {
      ({ error } = await postgres.from('jobs').insert(payload));
=======
      ({ error } = await supabase.from('jobs').update(payload).eq('id', jobId));
    } else {
      ({ error } = await supabase.from('jobs').insert(payload));
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    }
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save job', description: 'Please try again.', variant: 'destructive' });
      return;
    }
    toast({ title: mode === 'edit' ? 'Job updated' : 'Job published' });
    router.push('/employer/jobs');
  }

  if (authLoading || !user || loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center text-muted-foreground">Loading…</main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">{mode === 'edit' ? 'Edit job' : 'Post a Job'}</h1>
            <p className="mt-1 text-muted-foreground">
              Well-structured postings get up to 3x more qualified applicants.
            </p>
          </div>
        </div>

        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Role basics</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <Label>Job title *</Label>
                  <Input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Senior Backend Engineer" className="mt-2" required />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={form.category || 'none'} onValueChange={(v) => set('category', v === 'none' ? '' : v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not set</SelectItem>
                      {JOB_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Location</Label>
                  <Input value={form.location} onChange={(e) => set('location', e.target.value)} placeholder="e.g. London, UK" className="mt-2" />
                </div>
                <div>
                  <Label>Work mode</Label>
                  <Select value={form.work_mode} onValueChange={(v) => set('work_mode', v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                      <SelectItem value="onsite">On-site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Employment type</Label>
                  <Select value={form.employment_type} onValueChange={(v) => set('employment_type', v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="internship">Internship</SelectItem>
                      <SelectItem value="freelance">Freelance</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Experience level</Label>
                  <Select value={form.experience_level} onValueChange={(v) => set('experience_level', v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entry">Entry level</SelectItem>
                      <SelectItem value="mid">Mid level</SelectItem>
                      <SelectItem value="senior">Senior level</SelectItem>
                      <SelectItem value="lead">Lead / Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Application deadline</Label>
                  <Input type="date" value={form.application_deadline} onChange={(e) => set('application_deadline', e.target.value)} className="mt-2" />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Compensation</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Salary minimum (annual)</Label>
                  <Input type="number" min={0} value={form.salary_min} onChange={(e) => set('salary_min', e.target.value)} placeholder="80000" className="mt-2" />
                </div>
                <div>
                  <Label>Salary maximum (annual)</Label>
                  <Input type="number" min={0} value={form.salary_max} onChange={(e) => set('salary_max', e.target.value)} placeholder="120000" className="mt-2" />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Role details</h2>
              <div className="mt-4 space-y-4">
                <div>
                  <Label>Description *</Label>
                  <Textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={5} placeholder="What is this role, and why is it a great opportunity?" className="mt-2" required />
                </div>
                <div>
                  <Label>Responsibilities</Label>
                  <Textarea value={form.responsibilities} onChange={(e) => set('responsibilities', e.target.value)} rows={4} placeholder="Separate responsibilities with periods or new lines…" className="mt-2" />
                </div>
                <div>
                  <Label>Required skills (comma separated)</Label>
                  <Input value={form.skills} onChange={(e) => set('skills', e.target.value)} placeholder="React, TypeScript, GraphQL" className="mt-2" />
                </div>
                <div>
                  <Label>Qualifications</Label>
                  <Textarea value={form.qualifications} onChange={(e) => set('qualifications', e.target.value)} rows={3} placeholder="Degrees, years of experience, certifications…" className="mt-2" />
                </div>
              </div>
            </section>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : 'Publish job'}
              </Button>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
}
