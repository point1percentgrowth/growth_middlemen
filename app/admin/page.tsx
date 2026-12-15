'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users, Building2, Briefcase, FileText, ShieldCheck, Flag,
  CheckCircle2, XCircle, LayoutDashboard, Bell, UserCog,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { DashboardNav } from '@/components/dashboard-nav';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { timeAgo, companyInitials } from '@/lib/format';
import type { Company, Job, PlatformUser } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { timeAgo, companyInitials } from '@/lib/format';
import type { Company, Job, PlatformUser } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

type Report = {
  id: string;
  target_type: 'job' | 'company' | 'user';
  target_id: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  created_at: string;
};

const NAV = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/notifications', label: 'Notifications', icon: Bell },
];

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [stats, setStats] = useState({ users: 0, companies: 0, jobs: 0, applications: 0 });
  const [users, setUsers] = useState<(PlatformUser & { banned?: boolean })[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/admin'); return; }
    if (user.role !== 'admin') { router.push('/'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    (async () => {
      const [usersRes, companiesRes, jobsRes, reportsRes, appsCountRes] = await Promise.all([
        postgres.from('users').select('*').order('created_at', { ascending: false }).limit(50),
        postgres.from('companies').select('*').order('created_at', { ascending: false }).limit(50),
        postgres.from('jobs').select('*').order('created_at', { ascending: false }).limit(50),
        postgres.from('reports').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
        postgres.from('applications').select('id', { count: 'exact', head: true }),
=======
    const supabase = createClient();
    (async () => {
      const [usersRes, companiesRes, jobsRes, reportsRes, appsCountRes] = await Promise.all([
        supabase.from('users').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('companies').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('jobs').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('reports').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
        supabase.from('applications').select('id', { count: 'exact', head: true }),
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      ]);
      const allUsers = (usersRes.data as PlatformUser[]) || [];
      setUsers(allUsers);
      setCompanies((companiesRes.data as Company[]) || []);
      setJobs((jobsRes.data as Job[]) || []);
      setReports((reportsRes.data as Report[]) || []);
      setStats({
        users: allUsers.length,
        companies: ((companiesRes.data as Company[]) || []).length,
        jobs: ((jobsRes.data as Job[]) || []).length,
        applications: appsCountRes.count || 0,
      });
      setLoading(false);
    })();
  }, [user, authLoading, router]);

  async function toggleVerify(company: Company) {
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres
=======
    const supabase = createClient();
    const { error } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('companies')
      .update({ is_verified: !company.is_verified })
      .eq('id', company.id);
    if (error) {
      toast({ title: 'Could not update verification', variant: 'destructive' });
      return;
    }
    setCompanies((cs) => cs.map((c) => (c.id === company.id ? { ...c, is_verified: !c.is_verified } : c)));
    toast({ title: company.is_verified ? 'Company unverified' : 'Company verified' });
  }

  async function updateJobStatus(job: Job, status: Job['status']) {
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
    toast({ title: `Job ${status === 'closed' ? 'removed (closed)' : status}` });
  }

  async function resolveReport(report: Report, status: Report['status']) {
<<<<<<< HEAD
    const postgres = createClient();
    const { error } = await postgres.from('reports').update({ status }).eq('id', report.id);
=======
    const supabase = createClient();
    const { error } = await supabase.from('reports').update({ status }).eq('id', report.id);
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
    if (error) {
      toast({ title: 'Could not update report', variant: 'destructive' });
      return;
    }
    setReports((rs) => rs.filter((r) => r.id !== report.id));
    toast({ title: status === 'resolved' ? 'Report resolved' : 'Report dismissed' });
  }

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  const statCards = [
    { label: 'Total users', value: stats.users, icon: Users },
    { label: 'Companies', value: stats.companies, icon: Building2 },
    { label: 'Job postings', value: stats.jobs, icon: Briefcase },
    { label: 'Applications', value: stats.applications, icon: FileText },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
              <ShieldCheck className="h-7 w-7 text-primary" /> Admin
            </h1>
            <p className="mt-1 text-muted-foreground">Platform oversight: users, companies, listings, and reports.</p>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl gap-8 px-4 py-8 sm:px-6">
          <DashboardNav items={NAV} />
          <div className="min-w-0 flex-1 space-y-8">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((s) => (
                <div key={s.label} className="rounded-xl border bg-card p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{s.label}</p>
                    <s.icon className="h-4 w-4 text-primary" />
                  </div>
                  <p className="mt-2 text-2xl font-bold">{loading ? '…' : s.value}</p>
                </div>
              ))}
            </div>

            <section>
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <Flag className="h-5 w-5 text-primary" /> Pending reports ({reports.length})
              </h2>
              <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                {loading ? (
                  <p className="p-8 text-center text-muted-foreground">Loading…</p>
                ) : reports.length === 0 ? (
                  <p className="p-8 text-center text-sm text-muted-foreground">No pending reports. The marketplace is healthy.</p>
                ) : (
                  <ul className="divide-y">
                    {reports.map((r) => (
                      <li key={r.id} className="flex flex-wrap items-center gap-3 p-4">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium capitalize">{r.target_type} reported</p>
                          <p className="text-sm text-muted-foreground">“{r.reason}” · {timeAgo(r.created_at)}</p>
                        </div>
                        <Button size="sm" variant="outline" onClick={() => resolveReport(r, 'resolved')}>
                          <CheckCircle2 className="mr-1 h-4 w-4" /> Resolve
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => resolveReport(r, 'dismissed')}>
                          <XCircle className="mr-1 h-4 w-4" /> Dismiss
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold">Company verification</h2>
              <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                <ul className="divide-y">
                  {companies.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center gap-3 p-4">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted text-xs font-bold text-primary">
                        {c.logo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={c.logo_url} alt={c.name} className="h-full w-full object-cover" />
                        ) : (
                          companyInitials(c.name)
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-2 font-medium">
                          {c.name}
                          {c.is_demo && <Badge variant="outline" className="text-[10px] uppercase text-muted-foreground">Demo</Badge>}
                        </p>
                        <p className="text-xs text-muted-foreground">{c.industry || '—'} · {c.location || '—'}</p>
                      </div>
                      <Button
                        size="sm"
                        variant={c.is_verified ? 'secondary' : 'outline'}
                        onClick={() => toggleVerify(c)}
                        disabled={!!c.is_demo}
                      >
                        {c.is_verified ? (
                          <><CheckCircle2 className="mr-1 h-4 w-4 text-emerald-600" /> Verified</>
                        ) : 'Verify'}
                      </Button>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-lg font-semibold">Recent job postings</h2>
              <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                <ul className="divide-y">
                  {jobs.slice(0, 10).map((j) => (
                    <li key={j.id} className="flex flex-wrap items-center gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{j.title}</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {j.status} · {j.category || 'Uncategorized'} · {timeAgo(j.created_at)}
                        </p>
                      </div>
                      {j.status === 'open' ? (
                        <Button size="sm" variant="outline" onClick={() => updateJobStatus(j, 'closed')}>
                          Remove listing
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => updateJobStatus(j, 'open')}>
                          Restore
                        </Button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <UserCog className="h-5 w-5 text-primary" /> Recent users
              </h2>
              <div className="mt-4 overflow-hidden rounded-xl border bg-card shadow-sm">
                <ul className="divide-y">
                  {users.slice(0, 10).map((u) => (
                    <li key={u.id} className="flex items-center gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{u.full_name || u.email}</p>
                        <p className="text-xs text-muted-foreground">{u.email} · joined {timeAgo(u.created_at)}</p>
                      </div>
                      <Badge variant={u.role === 'admin' ? 'default' : 'secondary'} className="capitalize">{u.role}</Badge>
                    </li>
                  ))}
                  {!loading && users.length === 0 && (
                    <li className="p-8 text-center text-sm text-muted-foreground">No users yet.</li>
                  )}
                </ul>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
