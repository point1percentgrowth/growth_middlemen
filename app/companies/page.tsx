'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { MapPin, Search, CheckCircle2, Building2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { createClient } from '@/lib/postgres/client';
import { companyInitials } from '@/lib/format';
import type { Company } from '@/lib/types';
=======
import { createClient } from '@/lib/supabase/client';
import { companyInitials } from '@/lib/format';
import type { Company } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [q, setQ] = useState('');

  useEffect(() => {
    createClient()
      .from('companies')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(true);
        setCompanies((data as Company[]) || []);
        setLoading(false);
      });
  }, []);

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(q.toLowerCase()) ||
      (c.industry || '').toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">Top hiring companies</h1>
            <p className="mt-1 text-muted-foreground">Discover teams building on .1%Growth.</p>
            <div className="relative mt-6 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search companies or industries…" className="pl-9" />
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
<<<<<<< HEAD
              Could not load companies. Check the PostgreSQL connection and reload.
=======
              Could not load companies. Add your Supabase keys and reload.
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
            </div>
          )}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : filtered.length === 0 && !error ? (
            <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">
              <Building2 className="mx-auto h-8 w-8" />
              <p className="mt-3 font-medium text-foreground">No companies found</p>
              <p className="mt-1 text-sm">Try a different search term.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((c) => (
                <Link
                  key={c.id}
                  href={`/companies/${c.id}`}
                  className="group rounded-2xl border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border bg-muted font-bold text-primary">
                      {c.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={c.logo_url} alt={c.name} className="h-full w-full object-cover" />
                      ) : (
                        companyInitials(c.name)
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 truncate font-semibold group-hover:text-primary">
                        {c.name}
                        {c.is_verified && <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">{c.industry}</p>
                    </div>
                  </div>
                  <p className="mt-4 line-clamp-2 text-sm text-muted-foreground">{c.description}</p>
                  <p className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> {c.location} · {c.size} employees
                  </p>
                  {c.is_demo && (
                    <p className="mt-2 text-[10px] uppercase tracking-wide text-muted-foreground">Demo company</p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
