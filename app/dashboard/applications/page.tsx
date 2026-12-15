'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FileText, Bookmark, Bell, User, LayoutDashboard } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ApplicationStatusBadge } from '@/components/status-badges';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DashboardNav } from '@/components/dashboard-nav';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { APPLICATION_STATUS_FLOW } from '@/lib/format';
import type { Application } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { APPLICATION_STATUS_FLOW } from '@/lib/format';
import type { Application } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import type { LucideIcon } from 'lucide-react';

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
  { href: '/dashboard/saved', label: 'Saved Jobs', icon: Bookmark },
  { href: '/dashboard/applications', label: 'Applications', icon: FileText },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

type AppRow = Application & { jobs: { title: string; company_id: string } | null };

export default function ApplicationsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [apps, setApps] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/dashboard/applications'); return; }
    if (user.role !== 'seeker') { router.push('/employer'); return; }
    createClient()
      .from('applications')
      .select('*, jobs(title, company_id)')
      .eq('seeker_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setApps((data as AppRow[]) || []);
        setLoading(false);
      });
  }, [user, authLoading, router]);

  function stageIndex(status: string): number {
    if (status === 'rejected') return -1;
    const idx = APPLICATION_STATUS_FLOW.indexOf(status as never);
    return idx === -1 ? APPLICATION_STATUS_FLOW.length : idx;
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
            <h1 className="text-2xl font-bold sm:text-3xl">Applications</h1>
            <p className="mt-1 text-muted-foreground">Track every application from Applied through decision.</p>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <DashboardNav items={NAV} />
          <div className="min-w-0 flex-1">
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-32 animate-pulse rounded-xl bg-muted" />)}
              </div>
            ) : apps.length === 0 ? (
              <div className="rounded-xl border border-dashed p-12 text-center">
                <FileText className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 font-medium">No applications yet</p>
                <p className="mt-1 text-sm text-muted-foreground">When you apply to a job, it will appear here with live status updates.</p>
                <Button className="mt-4" asChild><Link href="/jobs">Browse jobs</Link></Button>
              </div>
            ) : (
              <div className="space-y-4">
                {apps.map((app) => {
                  const rejected = app.status === 'rejected';
                  const selected = app.status === 'selected';
                  const current = stageIndex(app.status);
                  return (
                    <div key={app.id} className="rounded-xl border bg-card p-6 shadow-sm">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <Link href={`/jobs/${app.job_id}`} className="font-semibold hover:text-primary">
                            {app.jobs?.title || 'Job'}
                          </Link>
                          <p className="mt-0.5 text-sm text-muted-foreground">
                            Applied {new Date(app.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <ApplicationStatusBadge status={app.status} />
                      </div>

                      {!rejected && (
                        <ol className="mt-5 flex items-center">
                          {APPLICATION_STATUS_FLOW.map((stage, i) => {
                            const done = i <= current;
                            return (
                              <li key={stage} className="flex flex-1 items-center last:flex-none">
                                <div className="flex flex-col items-center">
                                  <span className={`flex h-7 w-7 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors ${
                                    done ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground'
                                  }`}>
                                    {i + 1}
                                  </span>
                                </div>
                                {i < APPLICATION_STATUS_FLOW.length - 1 && (
                                  <div className={`mx-1 h-0.5 flex-1 ${i < current ? 'bg-primary' : 'bg-border'}`} />
                                )}
                              </li>
                            );
                          })}
                        </ol>
                      )}
                      {(selected || rejected) && (
                        <p className={`mt-4 rounded-lg p-3 text-sm ${selected ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                          {selected
                            ? 'Congratulations! The hiring team selected you for this role.'
                            : 'This application was not selected this time. Keep going — the right role is out there.'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
