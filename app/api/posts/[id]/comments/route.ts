import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await db.query('SELECT c.*, u.full_name, u.avatar_url FROM post_comments c JOIN users u ON u.id=c.author_id WHERE c.post_id=$1 ORDER BY c.created_at ASC', [params.id]);
  return NextResponse.json({ comments: rows });
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { body?: unknown };
  const comment = typeof body.body === 'string' ? body.body.trim() : '';
  if (!comment || comment.length > 2000) return NextResponse.json({ error: 'Enter a comment up to 2000 characters.' }, { status: 400 });
  const { rows } = await db.query('INSERT INTO post_comments(post_id,author_id,body) VALUES($1,$2,$3) RETURNING *', [params.id, session.userId, comment]);
  return NextResponse.json({ comment: rows[0] }, { status: 201 });
}
