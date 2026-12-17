import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session || session.role !== 'seeker') return NextResponse.json({ error: 'Job seeker sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { resume?: unknown; jobDescription?: unknown; jobId?: unknown };
  if (typeof body.resume !== 'string' || typeof body.jobDescription !== 'string' || !body.resume.trim() || !body.jobDescription.trim()) return NextResponse.json({ error: 'Resume and job description are required.' }, { status: 400 });
  const url = process.env.AI_SERVICE_URL; const key = process.env.AI_SERVICE_KEY;
  if (!url || !key) return NextResponse.json({ error: 'AI service is not configured.' }, { status: 503 });
  const response = await fetch(new URL('/ats-optimize', url), { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-key': key }, body: JSON.stringify({ resume: body.resume, job_description: body.jobDescription }), cache: 'no-store' });
  if (!response.ok) return NextResponse.json({ error: 'Could not optimize the resume.' }, { status: 502 });
  const result = await response.json();
  await db.query('INSERT INTO ats_optimizations(user_id,job_id,source_resume,optimized_resume,keywords) VALUES($1,$2,$3,$4,$5)', [session.userId, typeof body.jobId === 'string' ? body.jobId : null, body.resume, result.optimized_resume, result.keywords || []]);
  return NextResponse.json(result);
}
