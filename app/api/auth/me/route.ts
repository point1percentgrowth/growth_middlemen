import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';
export const runtime = 'nodejs';
export async function GET() {
  const session = currentSession();
  if (!session) return NextResponse.json({ user: null });
  const { rows } = await db.query('SELECT id,email,full_name,role,avatar_url,created_at FROM users WHERE id=$1', [session.userId]);
  return NextResponse.json({ user: rows[0] || null });
}
