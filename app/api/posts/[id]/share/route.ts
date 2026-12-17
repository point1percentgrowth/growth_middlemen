import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  await db.query('INSERT INTO post_shares(post_id,user_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [params.id, session.userId]);
  const count = (await db.query('SELECT count(*)::int AS count FROM post_shares WHERE post_id=$1', [params.id])).rows[0].count;
  return NextResponse.json({ count });
}
