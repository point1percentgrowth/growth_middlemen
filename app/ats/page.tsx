'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';

export default function AtsPage() {
  const [resume, setResume] = useState(''); const [jobDescription, setJobDescription] = useState(''); const [result, setResult] = useState<{ optimized_resume: string; keywords: string[]; score: number } | null>(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function optimize() { setBusy(true); setError(''); const response = await fetch('/api/ats/optimize', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ resume, jobDescription }) }); const data = await response.json(); if (!response.ok) setError(data.error || 'Could not optimize resume.'); else setResult(data); setBusy(false); }
  return <div className="flex min-h-screen flex-col"><Navbar /><main className="flex-1"><div className="mx-auto max-w-4xl px-4 py-10 sm:px-6"><h1 className="text-3xl font-bold">ATS Resume Optimizer</h1><p className="mt-2 text-muted-foreground">Compare your resume with a job description and identify missing keywords.</p><div className="mt-8 grid gap-5 md:grid-cols-2"><div><label className="text-sm font-medium">Resume text</label><Textarea className="mt-2 min-h-72" value={resume} onChange={(event) => setResume(event.target.value)} placeholder="Paste your resume text…" /></div><div><label className="text-sm font-medium">Job description</label><Textarea className="mt-2 min-h-72" value={jobDescription} onChange={(event) => setJobDescription(event.target.value)} placeholder="Paste the target job description…" /></div></div><Button className="mt-5" onClick={optimize} disabled={busy || !resume.trim() || !jobDescription.trim()}>{busy ? 'Analyzing…' : 'Optimize resume'}</Button>{error && <p className="mt-4 text-sm text-destructive">{error}</p>}{result && <section className="mt-8 rounded-xl border bg-card p-5"><p className="font-semibold">Keyword coverage: {result.score}%</p><p className="mt-2 text-sm text-muted-foreground">Suggested keywords: {result.keywords.join(', ') || 'Your resume already covers the main terms.'}</p><Textarea className="mt-4 min-h-72" value={result.optimized_resume} readOnly /></section>}</div></main><Footer /></div>;
}
