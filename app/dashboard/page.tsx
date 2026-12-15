'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase, Bookmark, FileText, TrendingUp, Bell, User, LayoutDashboard,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ApplicationStatusBadge } from '@/components/status-badges';
import { JobCard } from '@/components/job-card';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DashboardNav } from '@/components/dashboard-nav';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { fetchJobs } from '@/lib/jobs';
import type { JobWithCompany, Application, SeekerProfile } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { fetchJobs } from '@/lib/jobs';
import type { JobWithCompany, Application, SeekerProfile } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
  { href: '/dashboard/saved', label: 'Saved Jobs', icon: Bookmark },
  { href: '/dashboard/applications', label: 'Applications', icon: FileText },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

export default function SeekerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<SeekerProfile | null>(null);
  const [applications, setApplications] = useState<(Application & { jobs: { title: string } | null })[]>([]);
  const [saved, setSaved] = useState<JobWithCompany[]>([]);
  const [recommended, setRecommended] = useState<JobWithCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/dashboard'); return; }
    if (user.role !== 'seeker') { router.push('/employer'); return; }

<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const [profileRes, appsRes, savedRes] = await Promise.all([
        postgres.from('job_seeker_profiles').select('*').eq('user_id', user.id).maybeSingle(),
        postgres
=======
    const supabase = createClient();
    (async () => {
      const [profileRes, appsRes, savedRes] = await Promise.all([
        supabase.from('job_seeker_profiles').select('*').eq('user_id', user.id).maybeSingle(),
        supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
          .from('applications')
          .select('*, jobs(title)')
          .eq('seeker_id', user.id)
          .order('created_at', { ascending: false })
          .limit(6),
<<<<<<< HEAD
        postgres.from('saved_jobs').select('job_id').eq('seeker_id', user.id),
=======
        supabase.from('saved_jobs').select('job_id').eq('seeker_id', user.id),
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      ]);

      setProfile((profileRes.data as SeekerProfile) || null);
      setApplications((appsRes.data as typeof applications) || []);

      const savedIds = (savedRes.data || []).map((s) => s.job_id);
      const allJobs = await fetchJobs({});
      setSaved(allJobs.filter((j) => savedIds.includes(j.id)).slice(0, 4));

      const preferred = profileRes.data?.preferred_role || '';
      let recs = allJobs.filter((j) => !savedIds.includes(j.id));
      if (preferred) {
        const match = recs.filter((j) => j.title.toLowerCase().includes(preferred.toLowerCase().split(' ')[0]));
        if (match.length >= 3) recs = match;
      }
      setRecommended(recs.slice(0, 4));
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  const completion = (() => {
    if (!profile) return 10;
    const fields = [profile.headline, profile.summary, profile.resume_url, profile.experience_level, profile.education, profile.preferred_role, profile.preferred_location_type, profile.linkedin_url];
    const filled = fields.filter(Boolean).length;
    return Math.round((filled / fields.length) * 100);
  })();

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">Welcome back{user.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}</h1>
            <p className="mt-1 text-muted-foreground">Track your applications and discover your next opportunity.</p>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <DashboardNav items={NAV} />
          <div className="min-w-0 flex-1 space-y-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Profile completion</p>
                  <TrendingUp className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold">{completion}%</p>
                <Progress value={completion} className="mt-3" />
                {completion < 100 && (
                  <Button variant="link" size="sm" className="mt-2 h-auto p-0" asChild>
                    <Link href="/dashboard/profile">Complete your profile</Link>
                  </Button>
                )}
              </div>
              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Applications</p>
                  <FileText className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold">{applications.length}</p>
                <Button variant="link" size="sm" className="mt-2 h-auto p-0" asChild>
                  <Link href="/dashboard/applications">View tracker</Link>
                </Button>
              </div>
              <div className="rounded-xl border bg-card p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-muted-foreground">Saved jobs</p>
                  <Bookmark className="h-4 w-4 text-primary" />
                </div>
                <p className="mt-2 text-2xl font-bold">{saved.length}</p>
                <Button variant="link" size="sm" className="mt-2 h-auto p-0" asChild>
                  <Link href="/dashboard/saved">View saved</Link>
                </Button>
              </div>
            </div>

            <section>
              <h2 className="text-lg font-semibold">Recommended jobs</h2>
              <div className="mt-4 space-y-4">
                {loading ? (
                  Array.from({ length: 2 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />)
                ) : recommended.length > 0 ? (
                  recommended.map((job) => <JobCard key={job.id} job={job} />)
                ) : (
                  <div className="rounded-xl border border-dashed p-8 text-center">
                    <Briefcase className="mx-auto h-8 w-8 text-muted-foreground" />
                    <p className="mt-3 font-medium">No recommendations yet</p>
                    <p className="mt-1 text-sm text-muted-foreground">Add your preferred role in your profile to get matched.</p>
                    <Button size="sm" className="mt-4" asChild><Link href="/dashboard/profile">Update profile</Link></Button>
                  </div>
                )}
              </div>
            </section>

            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Application status tracker</h2>
                <Button variant="ghost" size="sm" asChild><Link href="/dashboard/applications">View all</Link></Button>
              </div>
              <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                {applications.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted-foreground">No applications yet. Browse jobs to get started.</p>
                ) : (
                  <ul className="divide-y">
                    {applications.slice(0, 4).map((app) => (
                      <li key={app.id} className="flex items-center justify-between gap-4 p-4">
                        <div className="min-w-0">
                          <Link href={`/jobs/${app.job_id}`} className="truncate font-medium hover:text-primary">
                            {app.jobs?.title || 'Job'}
                          </Link>
                          <p className="text-xs text-muted-foreground">Applied {new Date(app.created_at).toLocaleDateString()}</p>
                        </div>
                        <ApplicationStatusBadge status={app.status} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
