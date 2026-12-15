'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DashboardNav } from '@/components/dashboard-nav';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { JOB_CATEGORIES, EXPERIENCE_LEVEL_LABELS } from '@/lib/format';
import type { SeekerProfile } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { JOB_CATEGORIES, EXPERIENCE_LEVEL_LABELS } from '@/lib/format';
import type { SeekerProfile } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import type { LucideIcon } from 'lucide-react';
import { User, Bell } from 'lucide-react';

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/dashboard', label: 'Overview', icon: User },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
  { href: '/dashboard/saved', label: 'Saved Jobs', icon: User },
  { href: '/dashboard/applications', label: 'Applications', icon: User },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

export default function SeekerProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Partial<SeekerProfile>>({});
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/dashboard/profile'); return; }
    if (user.role !== 'seeker') { router.push('/employer'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const [profileRes, skillsRes] = await Promise.all([
        postgres.from('job_seeker_profiles').select('*').eq('user_id', user.id).maybeSingle(),
        postgres.from('candidate_skills').select('*').eq('seeker_id', user.id),
      ]);
      if (!profileRes.data) {
        await postgres.from('job_seeker_profiles').insert({ user_id: user.id });
=======
    const supabase = createClient();
    (async () => {
      const [profileRes, skillsRes] = await Promise.all([
        supabase.from('job_seeker_profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('candidate_skills').select('*').eq('seeker_id', user.id),
      ]);
      if (!profileRes.data) {
        await supabase.from('job_seeker_profiles').insert({ user_id: user.id });
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      } else {
        setProfile(profileRes.data as SeekerProfile);
      }
      setSkills((skillsRes.data || []).map((s) => s.skill));
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  function set<K extends keyof SeekerProfile>(key: K, value: SeekerProfile[K]) {
    setProfile((p) => ({ ...p, [key]: value }));
  }

  async function handleResumeUpload(file: File) {
    if (!user) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Maximum resume size is 5 MB.', variant: 'destructive' });
      return;
    }
    setUploading(true);
    const body = new FormData();
    body.append('file', file);
    const response = await fetch('/api/uploads/resume', { method: 'POST', body });
    const result = await response.json();
    if (!response.ok) {
      toast({ title: 'Upload failed', description: result.error, variant: 'destructive' });
      setUploading(false);
      return;
    }
    set('resume_url', result.url);
    setUploading(false);
    toast({ title: 'Resume uploaded' });
  }

  async function addSkill() {
    const skill = skillInput.trim();
    if (!skill || !user) return;
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres.from('candidate_skills').insert({ seeker_id: user.id, skill });
=======
    const supabase = createClient();
    const { error } = await supabase.from('candidate_skills').insert({ seeker_id: user.id, skill });
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    if (error) {
      if (error.message.includes('duplicate')) toast({ title: 'Skill already added' });
      return;
    }
    setSkills((s) => [...s, skill]);
    setSkillInput('');
  }

  async function removeSkill(skill: string) {
    if (!user) return;
<<<<<<< HEAD
    const postgres = createClient();
    await postgres.from('candidate_skills').delete().eq('seeker_id', user.id).eq('skill', skill);
=======
    const supabase = createClient();
    await supabase.from('candidate_skills').delete().eq('seeker_id', user.id).eq('skill', skill);
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    setSkills((s) => s.filter((x) => x !== skill));
  }

  async function handleSave() {
    if (!user) return;
    setSaving(true);
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres
=======
    const supabase = createClient();
    const { error } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('job_seeker_profiles')
      .update({
        headline: profile.headline || null,
        summary: profile.summary || null,
        experience_level: profile.experience_level || null,
        education: profile.education || null,
        portfolio_url: profile.portfolio_url || null,
        linkedin_url: profile.linkedin_url || null,
        preferred_role: profile.preferred_role || null,
        preferred_industry: profile.preferred_industry || null,
        preferred_employment_type: profile.preferred_employment_type || null,
        preferred_location_type: profile.preferred_location_type || null,
        availability: profile.availability || null,
        years_experience: profile.years_experience ?? null,
        resume_url: profile.resume_url || null,
      })
      .eq('user_id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save profile', description: 'Please try again.', variant: 'destructive' });
      return;
    }
    toast({ title: 'Profile saved' });
  }

  if (authLoading || !user || loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">My Profile</h1>
            <p className="mt-1 text-muted-foreground">This profile is attached to every application you submit.</p>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <DashboardNav items={NAV} />
          <div className="min-w-0 flex-1 space-y-6">
            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Professional basics</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Headline</Label>
                  <Input value={profile.headline || ''} onChange={(e) => set('headline', e.target.value)} placeholder="Senior Product Designer" className="mt-2" />
                </div>
                <div>
                  <Label>Experience level</Label>
                  <Select value={profile.experience_level || 'none'} onValueChange={(v) => set('experience_level', v === 'none' ? null : v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not set</SelectItem>
                      {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([v, l]) => (
                        <SelectItem key={v} value={v}>{l}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="sm:col-span-2">
                  <Label>Summary</Label>
                  <Textarea value={profile.summary || ''} onChange={(e) => set('summary', e.target.value)} rows={4} placeholder="A short paragraph about your background and what you are looking for…" className="mt-2" />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Resume</h2>
              <div className="mt-4 rounded-xl border border-dashed p-6 text-center">
                {profile.resume_url ? (
                  <div className="flex items-center justify-center gap-3">
                    <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
                      View uploaded resume
                    </a>
                    <Button variant="outline" size="sm" onClick={() => document.getElementById('resume-upload')?.click()}>
                      Replace
                    </Button>
                  </div>
                ) : (
                  <>
                    <Upload className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">Upload your resume (PDF or DOC, max 5 MB)</p>
                    <Button size="sm" className="mt-3" disabled={uploading} onClick={() => document.getElementById('resume-upload')?.click()}>
                      {uploading ? 'Uploading…' : 'Upload resume'}
                    </Button>
                  </>
                )}
                <input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleResumeUpload(file);
                  }}
                />
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Skills</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {skills.map((s) => (
                  <Badge key={s} variant="secondary" className="gap-1">
                    {s}
                    <button onClick={() => removeSkill(s)} aria-label={`Remove ${s}`}><X className="h-3 w-3" /></button>
                  </Badge>
                ))}
                {skills.length === 0 && <p className="text-sm text-muted-foreground">No skills added yet.</p>}
              </div>
              <div className="mt-4 flex gap-2">
                <Input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())} placeholder="e.g. React, SQL, Figma…" />
                <Button variant="outline" onClick={addSkill}><Plus className="h-4 w-4" /> Add</Button>
              </div>
            </section>

            <section className="rounded-2xl border bg-card p-6 shadow-sm">
              <h2 className="font-semibold">Preferences</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <Label>Preferred role</Label>
                  <Input value={profile.preferred_role || ''} onChange={(e) => set('preferred_role', e.target.value)} placeholder="e.g. Backend Engineer" className="mt-2" />
                </div>
                <div>
                  <Label>Preferred industry</Label>
                  <Select value={profile.preferred_industry || 'none'} onValueChange={(v) => set('preferred_industry', v === 'none' ? null : v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not set</SelectItem>
                      {JOB_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Employment type</Label>
                  <Select value={profile.preferred_employment_type || 'none'} onValueChange={(v) => set('preferred_employment_type', v === 'none' ? null : v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not set</SelectItem>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="internship">Internship</SelectItem>
                      <SelectItem value="freelance">Freelance</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Work location preference</Label>
                  <Select value={profile.preferred_location_type || 'none'} onValueChange={(v) => set('preferred_location_type', v === 'none' ? null : v)}>
                    <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Not set</SelectItem>
                      <SelectItem value="remote">Remote</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                      <SelectItem value="onsite">On-site</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Education</Label>
                  <Input value={profile.education || ''} onChange={(e) => set('education', e.target.value)} placeholder="BSc Computer Science, State University" className="mt-2" />
                </div>
                <div>
                  <Label>Years of experience</Label>
                  <Input type="number" min={0} max={50} value={profile.years_experience ?? ''} onChange={(e) => set('years_experience', e.target.value ? Number(e.target.value) : null)} className="mt-2" />
                </div>
                <div>
                  <Label>LinkedIn URL</Label>
                  <Input value={profile.linkedin_url || ''} onChange={(e) => set('linkedin_url', e.target.value)} placeholder="https://linkedin.com/in/…" className="mt-2" />
                </div>
                <div>
                  <Label>Portfolio URL</Label>
                  <Input value={profile.portfolio_url || ''} onChange={(e) => set('portfolio_url', e.target.value)} placeholder="https://yourportfolio.com" className="mt-2" />
                </div>
                <div className="sm:col-span-2">
                  <Label>Availability</Label>
                  <Input value={profile.availability || ''} onChange={(e) => set('availability', e.target.value)} placeholder="e.g. Available immediately, 2 weeks notice" className="mt-2" />
                </div>
              </div>
            </section>

            <div className="flex justify-end">
              <Button size="lg" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save profile'}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
