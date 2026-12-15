'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase, FileText, Star, CalendarClock, Plus, Eye,
  Building2, Users, Settings, Bell, LayoutDashboard, UserSearch,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { JobStatusBadge } from '@/components/status-badges';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DashboardNav } from '@/components/dashboard-nav';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { timeAgo } from '@/lib/format';
import type { Job, Application, Company } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { timeAgo } from '@/lib/format';
import type { Job, Application, Company } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
import type { LucideIcon } from 'lucide-react';

const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/employer', label: 'Overview', icon: LayoutDashboard },
  { href: '/employer/jobs', label: 'Manage Jobs', icon: Briefcase },
  { href: '/employer/applications', label: 'Applications', icon: FileText },
  { href: '/candidates', label: 'Search Candidates', icon: UserSearch },
  { href: '/employer/profile', label: 'Company Profile', icon: Building2 },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

type AppRow = Application & { jobs: { title: string; company_id: string } | null };

export default function EmployerDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<AppRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/employer'); return; }
    if (user.role !== 'employer') { router.push('/dashboard'); return; }

<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const { data: companyData } = await postgres
=======
    const supabase = createClient();
    (async () => {
      const { data: companyData } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
        .from('companies')
        .select('*')
        .eq('owner_id', user.id)
        .maybeSingle();
      const comp = (companyData as Company) || null;
      setCompany(comp);

      if (comp) {
        const [jobsRes, appsRes] = await Promise.all([
<<<<<<< HEAD
          postgres.from('jobs').select('*').eq('company_id', comp.id).order('created_at', { ascending: false }),
          postgres
=======
          supabase.from('jobs').select('*').eq('company_id', comp.id).order('created_at', { ascending: false }),
          supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
            .from('applications')
            .select('*, jobs(title, company_id)')
            .eq('jobs.company_id', comp.id)
            .order('created_at', { ascending: false }),
        ]);
        setJobs((jobsRes.data as Job[]) || []);
        setApplications((appsRes.data as AppRow[]) || []);
      }
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  const activeJobs = jobs.filter((j) => j.status === 'open');
  const newApps = applications.filter((a) => a.status === 'applied');
  const shortlisted = applications.filter((a) => a.status === 'shortlisted' || a.status === 'interview');

  const stats = [
    { label: 'Active jobs', value: activeJobs.length, icon: Briefcase, href: '/employer/jobs' },
    { label: 'Total applications', value: applications.length, icon: FileText, href: '/employer/applications' },
    { label: 'New applicants', value: newApps.length, icon: Users, href: '/employer/applications' },
    { label: 'Shortlisted', value: shortlisted.length, icon: Star, href: '/employer/applications' },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold sm:text-3xl">{company?.name || 'Recruiter'} Dashboard</h1>
                <p className="mt-1 text-muted-foreground">Your recruitment pipeline at a glance.</p>
              </div>
              <Button asChild>
                <Link href="/employer/jobs/new"><Plus className="mr-2 h-4 w-4" /> Post a Job</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <DashboardNav items={NAV} />
          <div className="min-w-0 flex-1 space-y-8">
            {!company && !loading ? (
              <div className="rounded-xl border border-dashed p-8 text-center">
                <Building2 className="mx-auto h-8 w-8 text-muted-foreground" />
                <p className="mt-3 font-medium">Finish setting up your company</p>
                <p className="mt-1 text-sm text-muted-foreground">Add your company details to start posting jobs.</p>
                <Button className="mt-4" asChild><Link href="/employer/profile">Set up company</Link></Button>
              </div>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {stats.map((s) => (
                    <Link key={s.label} href={s.href} className="rounded-xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">{s.label}</p>
                        <s.icon className="h-4 w-4 text-primary" />
                      </div>
                      <p className="mt-2 text-2xl font-bold">{loading ? '…' : s.value}</p>
                    </Link>
                  ))}
                </div>

                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Your job postings</h2>
                    <Button variant="ghost" size="sm" asChild><Link href="/employer/jobs">Manage all</Link></Button>
                  </div>
                  <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                    {loading ? (
                      <div className="p-8 text-center text-muted-foreground">Loading…</div>
                    ) : jobs.length === 0 ? (
                      <p className="p-8 text-center text-sm text-muted-foreground">
                        No job postings yet. Click “Post a Job” to publish your first opening.
                      </p>
                    ) : (
                      <ul className="divide-y">
                        {jobs.slice(0, 5).map((job) => (
                          <li key={job.id} className="flex flex-wrap items-center gap-3 p-4">
                            <div className="min-w-0 flex-1">
                              <Link href={`/jobs/${job.id}`} className="font-medium hover:text-primary">{job.title}</Link>
                              <p className="text-xs text-muted-foreground">
                                Posted {timeAgo(job.created_at)} · <Eye className="inline h-3 w-3" /> {job.views} views
                              </p>
                            </div>
                            <JobStatusBadge status={job.status} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>

                <section>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Recent applicants</h2>
                    <Button variant="ghost" size="sm" asChild><Link href="/employer/applications">View all</Link></Button>
                  </div>
                  <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                    {loading ? (
                      <div className="p-8 text-center text-muted-foreground">Loading…</div>
                    ) : applications.length === 0 ? (
                      <p className="p-8 text-center text-sm text-muted-foreground">
                        No applications yet. They will appear here as candidates apply.
                      </p>
                    ) : (
                      <ul className="divide-y">
                        {applications.slice(0, 5).map((app) => (
                          <li key={app.id} className="flex items-center justify-between gap-3 p-4">
                            <div>
                              <p className="font-medium">{app.jobs?.title || 'Job'}</p>
                              <p className="text-xs text-muted-foreground">{timeAgo(app.created_at)}</p>
                            </div>
                            <Button variant="outline" size="sm" asChild>
                              <Link href="/employer/applications">Review</Link>
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </section>
              </>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
