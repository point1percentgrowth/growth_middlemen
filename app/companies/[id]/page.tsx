'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Globe, CheckCircle2, Users, Briefcase, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { JobCard } from '@/components/job-card';
<<<<<<< HEAD
import { createClient } from '@/lib/postgres/client';
import { fetchJobs } from '@/lib/jobs';
import { companyInitials } from '@/lib/format';
import type { Company } from '@/lib/types';
import type { JobWithCompany } from '@/lib/types';
=======
import { createClient } from '@/lib/supabase/client';
import { fetchJobs } from '@/lib/jobs';
import { companyInitials } from '@/lib/format';
import type { Company } from '@/lib/supabase/types';
import type { JobWithCompany } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

export default function CompanyProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<JobWithCompany[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    (async () => {
<<<<<<< HEAD
      const postgres = createClient();
      const { data } = await postgres
=======
      const supabase = createClient();
      const { data } = await supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
        .from('companies')
        .select('*')
        .eq('id', id)
        .maybeSingle();
      setCompany((data as Company) || null);
      try {
        const all = await fetchJobs({});
        setJobs(all.filter((j) => j.company_id === id));
      } catch {}
      setLoading(false);
    })();
  }, [id]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {loading ? (
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
            <div className="h-56 animate-pulse rounded-xl bg-muted" />
          </div>
        ) : !company ? (
          <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
            <h1 className="text-2xl font-bold">Company not found</h1>
            <Button className="mt-6" asChild><Link href="/companies">All companies</Link></Button>
          </div>
        ) : (
          <>
            <div className="border-b bg-white">
              <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                  <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border bg-muted text-2xl font-bold text-primary">
                    {company.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={company.logo_url} alt={company.name} className="h-full w-full object-cover" />
                    ) : (
                      companyInitials(company.name)
                    )}
                  </div>
                  <div className="flex-1">
                    <h1 className="flex flex-wrap items-center gap-2 text-3xl font-bold">
                      {company.name}
                      {company.is_verified && <CheckCircle2 className="h-6 w-6 text-primary" />}
                    </h1>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                      {company.industry && <span className="flex items-center gap-1"><Building2 className="h-4 w-4" /> {company.industry}</span>}
                      {company.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {company.location}</span>}
                      {company.size && <span className="flex items-center gap-1"><Users className="h-4 w-4" /> {company.size} employees</span>}
                    </p>
                  </div>
                  {company.website && (
                    <Button variant="outline" asChild>
                      <a href={company.website} target="_blank" rel="noopener noreferrer">
                        <Globe className="mr-2 h-4 w-4" /> Website
                      </a>
                    </Button>
                  )}
                </div>
              </div>
            </div>

            <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
              <div className="grid gap-8 lg:grid-cols-3">
                <div className="space-y-6 lg:col-span-2">
                  <section className="rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                    <h2 className="text-lg font-semibold">About {company.name}</h2>
                    <p className="mt-3 leading-relaxed text-foreground/90">{company.description}</p>
                    {company.culture && (
                      <>
                        <h3 className="mt-6 font-semibold">Culture</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{company.culture}</p>
                      </>
                    )}
                    {company.benefits && (
                      <>
                        <h3 className="mt-6 font-semibold">Benefits</h3>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {company.benefits.split(',').map((b) => (
                            <Badge key={b} variant="secondary" className="font-normal">{b.trim()}</Badge>
                          ))}
                        </div>
                      </>
                    )}
                  </section>

                  <section>
                    <h2 className="flex items-center gap-2 text-lg font-semibold">
                      <Briefcase className="h-5 w-5 text-primary" />
                      Active job openings ({jobs.length})
                    </h2>
                    <div className="mt-4 space-y-4">
                      {jobs.map((job) => <JobCard key={job.id} job={job} showDemoBadge={false} />)}
                      {jobs.length === 0 && (
                        <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                          No open roles right now.
                        </p>
                      )}
                    </div>
                  </section>
                </div>
              </div>
              {company.is_demo && (
                <p className="mt-8 rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                  This is a demo company profile included in the platform preview.
                </p>
              )}
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
