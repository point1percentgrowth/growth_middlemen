import { NextRequest, NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import { mkdir, writeFile } from 'fs/promises';
import path from 'path';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';
const MAX_SIZE = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session || session.role !== 'seeker') return NextResponse.json({ error: 'Job seeker sign in required' }, { status: 403 });
  const file = (await request.formData()).get('file');
  if (!(file instanceof File) || file.size < 1 || file.size > MAX_SIZE || file.type !== 'application/pdf') return NextResponse.json({ error: 'Upload a PDF up to 5 MB' }, { status: 400 });
  const bytes = Buffer.from(await file.arrayBuffer());
  if (bytes.subarray(0, 5).toString() !== '%PDF-') return NextResponse.json({ error: 'Invalid PDF file' }, { status: 400 });
  const id = randomUUID();
  const folder = path.resolve(process.env.PDF_STORAGE_DIR || path.join(process.cwd(), 'private-uploads', 'resumes'));
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, `${id}.pdf`), bytes, { flag: 'wx' });
  const url = `/api/files/resumes/${id}`;
  await db.query('UPDATE job_seeker_profiles SET resume_url=$1 WHERE user_id=$2', [url, session.userId]);
  return NextResponse.json({ url });
}
