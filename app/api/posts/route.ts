import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  const session = currentSession();
  const { rows } = await db.query(`SELECT p.*, u.full_name, u.avatar_url,
    (SELECT count(*)::int FROM post_likes l WHERE l.post_id=p.id) AS likes,
    (SELECT count(*)::int FROM post_comments c WHERE c.post_id=p.id) AS comments,
    (SELECT count(*)::int FROM post_shares s WHERE s.post_id=p.id) AS shares,
    ${session ? 'EXISTS (SELECT 1 FROM post_likes ml WHERE ml.post_id=p.id AND ml.user_id=$1) AS liked' : 'false AS liked'}
    FROM creator_posts p JOIN users u ON u.id=p.author_id WHERE p.visibility='public' ORDER BY p.created_at DESC LIMIT 50`, session ? [session.userId] : []);
  return NextResponse.json({ posts: rows });
}

export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { title?: string; body?: string; mediaUrl?: string; mediaType?: string };
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 200) : null;
  const content = typeof body.body === 'string' ? body.body.trim().slice(0, 10000) : null;
  const mediaUrl = typeof body.mediaUrl === 'string' ? body.mediaUrl.trim().slice(0, 2000) : null;
  if (!title && !content && !mediaUrl) return NextResponse.json({ error: 'Add text or media to publish a post.' }, { status: 400 });
  const mediaType = ['image', 'video', 'document'].includes(body.mediaType || '') ? body.mediaType : null;
  const { rows } = await db.query('INSERT INTO creator_posts(author_id,title,body,media_url,media_type) VALUES($1,$2,$3,$4,$5) RETURNING *', [session.userId, title, content, mediaUrl, mediaType]);
  return NextResponse.json({ post: rows[0] }, { status: 201 });
}
