'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  ArrowRight,
  Building2,
  Briefcase,
  FileText,
  Users,
  TrendingUp,
  Shield,
  Globe,
  Zap,
  CheckCircle2,
  Star,
  Quote,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { JobCard } from '@/components/job-card';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { fetchJobs } from '@/lib/jobs';
<<<<<<< HEAD
import { createClient } from '@/lib/postgres/client';
import { JOB_CATEGORIES, companyInitials } from '@/lib/format';
import type { JobWithCompany } from '@/lib/types';
=======
import { createClient } from '@/lib/supabase/client';
import { JOB_CATEGORIES, companyInitials } from '@/lib/format';
import type { JobWithCompany } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

const CATEGORY_ICONS: Record<string, typeof Briefcase> = {
  Engineering: Briefcase,
  Design: FileText,
  Product: Zap,
  Data: TrendingUp,
  Marketing: Globe,
  Operations: Users,
};

const STEPS_SEEKER = [
  { icon: FileText, title: 'Create your profile', text: 'Add your experience, skills, and resume once. Your profile becomes your application.' },
  { icon: Search, title: 'Discover roles', text: 'Search and filter opportunities that match your goals across every industry.' },
  { icon: TrendingUp, title: 'Apply and track', text: 'Apply in one click and follow every application from review to offer.' },
];

const STEPS_EMPLOYER = [
  { icon: Building2, title: 'Post your role', text: 'Publish a vacancy in minutes with structured details candidates can filter on.' },
  { icon: Users, title: 'Discover talent', text: 'Search candidates by skills, experience, and availability with precise filters.' },
  { icon: CheckCircle2, title: 'Hire with confidence', text: 'Shortlist, schedule interviews, and manage the whole pipeline in one dashboard.' },
];

const TESTIMONIALS = [
  {
    name: 'Sarah Kim',
    role: 'Product Designer, hired via .1%Growth',
    quote: 'I applied to five roles on a Tuesday and had two interviews by Friday. The application tracker meant I always knew exactly where I stood.',
  },
  {
    name: 'Daniel Osei',
    role: 'Head of Talent, Atlas Fintech',
    quote: 'The candidate quality we see here is a step above anywhere else. We made three senior hires in our first two months on the platform.',
  },
  {
    name: 'Priya Sharma',
    role: 'Backend Engineer, hired via .1%Growth',
    quote: 'A clean, serious platform without the noise. Saved jobs, recommended roles, and status updates actually work the way you expect.',
  },
];

const WHY = [
  { icon: Shield, title: 'Verified companies', text: 'Every employer is reviewed before they can contact candidates, keeping the marketplace free of spam and scams.' },
  { icon: Zap, title: 'One-profile applications', text: 'Build your profile once and apply anywhere in seconds. No more re-typing your history into forms.' },
  { icon: TrendingUp, title: 'Transparent tracking', text: 'Follow every application through review, shortlisting, interviews, and offers. Never wonder again.' },
  { icon: Globe, title: 'Built for global work', text: 'Remote, hybrid, and on-site roles across every timezone, from startups to global enterprises.' },
];

export default function HomePage() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('all');
  const [featured, setFeatured] = useState<JobWithCompany[]>([]);
  const [remoteJobs, setRemoteJobs] = useState<JobWithCompany[]>([]);
  const [companies, setCompanies] = useState<{ id: string; name: string; industry: string | null; location: string | null; logo_url: string | null; is_verified: boolean; is_demo: boolean }[]>([]);

  useEffect(() => {
    fetchJobs({}).then((jobs) => {
      setFeatured(jobs.slice(0, 6));
      setRemoteJobs(jobs.filter((j) => j.work_mode === 'remote').slice(0, 3));
    }).catch(() => {});
    createClient()
      .from('companies')
      .select('id, name, industry, location, logo_url, is_verified, is_demo')
      .limit(6)
      .then(({ data }) => setCompanies((data as typeof companies) || []));
  }, []);

  function runSearch() {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (location) params.set('location', location);
    if (category && category !== 'all') params.set('category', category);
    router.push(`/jobs?${params.toString()}`);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b bg-white">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,rgba(25,42,204,0.08),transparent)]"
          />
          <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <p className="animate-fade-up text-sm font-medium text-primary">
                Small opportunities. Compounding careers.
              </p>
              <h1 className="animate-fade-up mt-4 text-4xl font-bold tracking-tight sm:text-6xl" style={{ animationDelay: '60ms' }}>
                Your Next Opportunity <span className="text-gradient">Starts Here.</span>
              </h1>
              <p className="animate-fade-up mx-auto mt-6 max-w-2xl text-lg text-muted-foreground" style={{ animationDelay: '120ms' }}>
                Discover opportunities, connect with ambitious companies, and build a
                career that compounds over time.
              </p>

              <div className="animate-fade-up mx-auto mt-10 max-w-4xl" style={{ animationDelay: '180ms' }}>
                <div className="flex flex-col gap-2 rounded-2xl border bg-white p-3 shadow-lg shadow-primary/5 sm:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                      placeholder="Job title or keyword"
                      className="border-0 bg-transparent pl-9 text-base shadow-none focus-visible:ring-0"
                    />
                  </div>
                  <div className="relative flex-1 sm:border-l">
                    <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && runSearch()}
                      placeholder="Location"
                      className="border-0 bg-transparent pl-9 text-base shadow-none focus-visible:ring-0"
                    />
                  </div>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="w-full border-0 bg-transparent text-base shadow-none sm:w-44 sm:border-l">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All categories</SelectItem>
                      {JOB_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="lg" onClick={runSearch} className="h-12">
                    Search Jobs
                  </Button>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Button variant="outline" size="lg" asChild>
                    <Link href="/jobs">Explore Opportunities <ArrowRight className="ml-2 h-4 w-4" /></Link>
                  </Button>
                  <Button variant="ghost" size="lg" asChild>
                    <Link href="/signup?role=employer">Hire Talent</Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured jobs */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Featured opportunities</h2>
              <p className="mt-2 text-muted-foreground">Hand-picked roles from ambitious, verified companies.</p>
            </div>
            <Button variant="ghost" asChild className="hidden sm:inline-flex">
              <Link href="/jobs">View all jobs <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {featured.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
            {featured.length === 0 && (
              <p className="col-span-2 rounded-xl border border-dashed p-8 text-center text-muted-foreground">
                Connect the database to see live job openings.
              </p>
            )}
          </div>
        </section>

        {/* Top companies */}
        <section className="border-y bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">Top hiring companies</h2>
                <p className="mt-2 text-muted-foreground">Teams actively growing on .1%Growth.</p>
              </div>
              <Button variant="ghost" asChild className="hidden sm:inline-flex">
                <Link href="/companies">All companies <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {companies.map((c) => (
                <Link
                  key={c.id}
                  href={`/companies/${c.id}`}
                  className="group flex items-center gap-4 rounded-xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border bg-muted font-bold text-primary">
                    {c.logo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={c.logo_url} alt={c.name} className="h-full w-full object-cover" />
                    ) : (
                      companyInitials(c.name)
                    )}
                  </div>
                  <div>
                    <p className="flex items-center gap-1 font-semibold group-hover:text-primary">
                      {c.name}
                      {c.is_verified && <CheckCircle2 className="h-4 w-4 text-primary" />}
                    </p>
                    <p className="text-sm text-muted-foreground">{c.industry} · {c.location}</p>
                  </div>
                </Link>
              ))}
              {companies.length === 0 && (
                <p className="col-span-3 rounded-xl border border-dashed p-8 text-center text-muted-foreground">
                  Connect the database to see hiring companies.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">Browse jobs by category</h2>
          <p className="mt-2 text-muted-foreground">Find roles in the fields moving the fastest.</p>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {JOB_CATEGORIES.slice(0, 6).map((cat) => {
              const Icon = CATEGORY_ICONS[cat] || Briefcase;
              return (
                <Link
                  key={cat}
                  href={`/jobs?category=${encodeURIComponent(cat)}`}
                  className="group flex flex-col items-center gap-3 rounded-xl border bg-card p-6 text-center transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium">{cat}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Remote opportunities */}
        {remoteJobs.length > 0 && (
          <section className="border-y bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">
              <div className="flex items-end justify-between">
                <div>
                  <h2 className="text-2xl font-bold sm:text-3xl">Remote opportunities</h2>
                  <p className="mt-2 text-muted-foreground">Work from anywhere roles, updated daily.</p>
                </div>
                <Button variant="ghost" asChild className="hidden sm:inline-flex">
                  <Link href="/jobs?work_mode=remote">All remote jobs <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </div>
              <div className="mt-8 grid gap-4 lg:grid-cols-3">
                {remoteJobs.map((job) => (
                  <JobCard key={job.id} job={job} showDemoBadge={false} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">How it works</h2>
            <p className="mt-2 text-muted-foreground">Two sides, one marketplace built for serious hiring.</p>
          </div>
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            {[
              { label: 'For job seekers', steps: STEPS_SEEKER, cta: { href: '/signup', label: 'Create a free profile' } },
              { label: 'For employers', steps: STEPS_EMPLOYER, cta: { href: '/signup?role=employer', label: 'Start hiring' } },
            ].map((side) => (
              <div key={side.label} className="rounded-2xl border bg-white p-8 shadow-sm">
                <h3 className="text-lg font-semibold text-primary">{side.label}</h3>
                <ol className="mt-6 space-y-6">
                  {side.steps.map((step, i) => (
                    <li key={step.title} className="flex gap-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <step.icon className="h-5 w-5" />
                      </span>
                      <div>
                        <p className="font-medium">
                          <span className="text-muted-foreground">{i + 1}. </span>
                          {step.title}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Button className="mt-8 w-full" asChild>
                  <Link href={side.cta.href}>{side.cta.label}</Link>
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Why choose */}
        <section className="border-y bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold sm:text-3xl">Why choose .1%Growth</h2>
              <p className="mt-2 text-muted-foreground">Serious infrastructure for serious careers.</p>
            </div>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {WHY.map((item) => (
                <div key={item.title}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <item.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-2xl font-bold sm:text-3xl">Loved by candidates and recruiters</h2>
            <p className="mt-2 text-muted-foreground">Stories from both sides of the marketplace.</p>
          </div>
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="flex flex-col rounded-2xl border bg-card p-6 shadow-sm">
                <Quote className="h-6 w-6 text-primary/30" />
                <div className="mt-3 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-4 border-t pt-4">
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* Recruiter CTA */}
        <section className="px-4 pb-20 sm:px-6">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary px-6 py-16 text-center text-primary-foreground sm:px-16">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(255,255,255,0.15),transparent)]" />
            <div className="relative">
              <h2 className="text-3xl font-bold sm:text-4xl">Hiring? Find your next great teammate.</h2>
              <p className="mx-auto mt-4 max-w-xl text-primary-foreground/80">
                Publish your roles in minutes and reach candidates who are actively
                building their careers. Your first job post is free.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/signup?role=employer">Hire Talent</Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  <Link href="/candidates">Search Candidates</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
