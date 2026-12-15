import { NextRequest, NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';
export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = currentSession();
  if (!session || !/^[0-9a-f-]{36}$/i.test(params.id)) return new NextResponse('Not found', { status: 404 });
  const url = `/api/files/resumes/${params.id}`;
  const owner = await db.query('SELECT 1 FROM job_seeker_profiles WHERE user_id=$1 AND resume_url=$2', [session.userId, url]);
  const employer = session.role === 'employer' ? await db.query('SELECT 1 FROM applications a JOIN jobs j ON j.id=a.job_id JOIN companies c ON c.id=j.company_id WHERE c.owner_id=$1 AND a.resume_url=$2 LIMIT 1', [session.userId, url]) : { rowCount: 0 };
  if (!owner.rowCount && !employer.rowCount && session.role !== 'admin') return new NextResponse('Not found', { status: 404 });
  try {
    const folder = path.resolve(process.env.PDF_STORAGE_DIR || path.join(process.cwd(), 'private-uploads', 'resumes'));
    const file = await readFile(path.join(folder, `${params.id}.pdf`));
    return new NextResponse(file, { headers: { 'content-type': 'application/pdf', 'content-disposition': 'inline; filename="resume.pdf"', 'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff' } });
  } catch { return new NextResponse('Not found', { status: 404 }); }
}
