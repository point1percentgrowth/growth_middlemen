'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, MapPin, GraduationCap, Link2, Globe, UserSearch } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
<<<<<<< HEAD
import { useAuth } from '@/lib/auth-context';
import { createClient } from '@/lib/postgres/client';
import { EXPERIENCE_LEVEL_LABELS, WORK_MODE_LABELS } from '@/lib/format';
import type { SeekerProfile, WorkMode, ExperienceLevel } from '@/lib/types';
=======
import { useAuth } from '@/lib/supabase/auth-context';
import { createClient } from '@/lib/supabase/client';
import { EXPERIENCE_LEVEL_LABELS, WORK_MODE_LABELS } from '@/lib/format';
import type { SeekerProfile, WorkMode, ExperienceLevel } from '@/lib/supabase/types';
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d

type Candidate = SeekerProfile & {
  users: { full_name: string; email: string } | null;
  candidate_skills: { skill: string }[];
};

export default function CandidateSearchPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [skillFilter, setSkillFilter] = useState('');
  const [expFilter, setExpFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [remoteFilter, setRemoteFilter] = useState('all');

  useEffect(() => {
    if (authLoading) return;
    if (!user) { router.push('/login?next=/candidates'); return; }
    if (user.role === 'seeker') { router.push('/dashboard'); return; }
<<<<<<< HEAD
    const postgres = createClient();
    postgres
=======
    const supabase = createClient();
    supabase
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
      .from('job_seeker_profiles')
      .select('*, users(full_name, email), candidate_skills(skill)')
      .order('created_at', { ascending: false })
      .then(({ data, error: err }) => {
        if (err) setError(true);
        setCandidates((data as Candidate[]) || []);
        setLoading(false);
      });
  }, [user, authLoading, router]);

  const filtered = candidates.filter((c) => {
    const skills = (c.candidate_skills || []).map((s) => s.skill.toLowerCase());
    if (skillFilter && !skills.some((s) => s.includes(skillFilter.toLowerCase()))) return false;
    if (expFilter !== 'all' && c.experience_level !== expFilter) return false;
    if (locationFilter && !(c.preferred_location_type || '').toLowerCase().includes(locationFilter.toLowerCase())) return false;
    if (remoteFilter !== 'all' && c.preferred_location_type !== remoteFilter) return false;
    return true;
  });

  if (authLoading || !user) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="border-b bg-white">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h1 className="text-2xl font-bold sm:text-3xl">Find Talent</h1>
            <p className="mt-1 text-muted-foreground">Discover professionals actively building their careers.</p>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          <div className="mb-6 grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)} placeholder="Skill (e.g. React)" className="pl-9" />
            </div>
            <Input value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} placeholder="Location preference" />
            <Select value={expFilter} onValueChange={setExpFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any experience</SelectItem>
                {Object.entries(EXPERIENCE_LEVEL_LABELS).map(([v, l]) => (
                  <SelectItem key={v} value={v}>{l}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={remoteFilter} onValueChange={setRemoteFilter}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any work mode</SelectItem>
                <SelectItem value="remote">Remote</SelectItem>
                <SelectItem value="hybrid">Hybrid</SelectItem>
                <SelectItem value="onsite">On-site</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {error && (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
<<<<<<< HEAD
              Could not load candidates. Check the PostgreSQL connection and reload.
=======
              Could not load candidates. Add your Supabase keys and reload.
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
            </div>
          )}

          {loading ? (
            <div className="grid gap-4 md:grid-cols-2">
              {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-48 animate-pulse rounded-xl bg-muted" />)}
            </div>
          ) : filtered.length === 0 && !error ? (
            <div className="rounded-xl border border-dashed p-12 text-center">
              <UserSearch className="mx-auto h-8 w-8 text-muted-foreground" />
              <p className="mt-3 font-medium">No candidates match your filters</p>
              <p className="mt-1 text-sm text-muted-foreground">Candidate profiles appear here as professionals join .1%Growth.</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((c) => (
                <div key={c.id} className="flex flex-col gap-4 rounded-xl border bg-card p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12 border">
                      <AvatarImage src={undefined} />
                      <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                        {(c.users?.full_name || 'C').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{c.users?.full_name || 'Candidate'}</p>
                      <p className="truncate text-sm text-muted-foreground">{c.headline || 'No headline yet'}</p>
                    </div>
                  </div>

                  {(c.candidate_skills || []).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {(c.candidate_skills || []).slice(0, 6).map((s) => (
                        <Badge key={s.skill} variant="secondary">{s.skill}</Badge>
                      ))}
                    </div>
                  )}

                  <div className="space-y-1 text-sm text-muted-foreground">
                    {c.experience_level && <p>Experience: {EXPERIENCE_LEVEL_LABELS[c.experience_level as ExperienceLevel] || c.experience_level}</p>}
                    {c.education && <p className="flex items-center gap-1.5"><GraduationCap className="h-4 w-4" /> {c.education}</p>}
                    {c.preferred_role && <p className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> Prefers: {c.preferred_role}</p>}
                    {c.preferred_location_type && (
                      <p className="flex items-center gap-1.5">
                        <Globe className="h-4 w-4" />
                        {WORK_MODE_LABELS[c.preferred_location_type as WorkMode] || c.preferred_location_type}
                      </p>
                    )}
                  </div>

                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex gap-3">
                      {c.linkedin_url && (
                        <a href={c.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-primary hover:underline">LinkedIn</a>
                      )}
                      {c.portfolio_url && (
                        <a href={c.portfolio_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                          <Link2 className="h-3 w-3" /> Portfolio
                        </a>
                      )}
                    </div>
                    <Button variant="outline" size="sm">View Profile</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
