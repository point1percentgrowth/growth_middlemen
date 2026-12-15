'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Bookmark, Bell, User, FileText, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobCard } from '@/components/job-card';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DashboardNav } from '@/components/dashboard-nav';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { fetchJobs } from '@/lib/jobs';
import type { JobWithCompany } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { fetchJobs } from '@/lib/jobs';
import type { JobWithCompany } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import type { LucideIcon } from 'lucide-react';

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
  { href: '/dashboard/saved', label: 'Saved Jobs', icon: Bookmark },
  { href: '/dashboard/applications', label: 'Applications', icon: FileText },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

export default function SavedJobsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [saved, setSaved] = useState<JobWithCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/dashboard/saved'); return; }
    if (user.role !== 'seeker') { router.push('/employer'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const { data } = await postgres
=======
    const supabase = createClient();
    (async () => {
      const { data } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
        .from('saved_jobs')
        .select('job_id')
        .eq('seeker_id', user.id);
      const ids = (data || []).map((s) => s.job_id);
      if (ids.length === 0) { setLoading(false); return; }
      const all = await fetchJobs({});
      setSaved(all.filter((j) => ids.includes(j.id)));
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  function removeSaved(jobId: string) {
    setSaved((jobs) => jobs.filter((j) => j.id !== jobId));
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
            <h1 className="text-2xl font-bold sm:text-3xl">Saved Jobs</h1>
            <p className="mt-1 text-muted-foreground">Opportunities you bookmarked for later.</p>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <DashboardNav items={NAV} />
          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />)}
              </div>
            ) : saved.length === 0 ? (
              <div className="rounded-xl border border-dashed p-12 text-center">
                <Bookmark className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No saved jobs yet</p>
                <p className="mt-1 text-sm text-muted-foreground">Bookmark jobs to keep track of roles you like.</p>
                <Button className="mt-4" asChild><Link href="/jobs">Browse jobs</Link></Button>
              </div>
            ) : (
              <div className="space-y-4">
                {saved.map((job) => (
                  <JobCard key={job.id} job={job} saved onUnsave={removeSaved} />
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
