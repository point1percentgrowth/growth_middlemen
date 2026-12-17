import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

async function member(id: string, userId: string) { return ((await db.query('SELECT 1 FROM conversation_members WHERE conversation_id=$1 AND user_id=$2', [id, userId])).rowCount || 0) > 0; }

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const session = currentSession();
  if (!session || !(await member(params.id, session.userId))) return NextResponse.json({ error: 'Not authorized.' }, { status: 403 });
  const { rows } = await db.query('SELECT m.*,u.full_name FROM messages m JOIN users u ON u.id=m.sender_id WHERE m.conversation_id=$1 ORDER BY m.created_at ASC LIMIT 200', [params.id]);
  return NextResponse.json({ messages: rows });
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const session = currentSession();
  if (!session || !(await member(params.id, session.userId))) return NextResponse.json({ error: 'Not authorized.' }, { status: 403 });
  const body = await request.json().catch(() => ({})) as { body?: unknown };
  const message = typeof body.body === 'string' ? body.body.trim() : '';
  if (!message || message.length > 5000) return NextResponse.json({ error: 'Enter a message up to 5000 characters.' }, { status: 400 });
  const { rows } = await db.query('INSERT INTO messages(conversation_id,sender_id,body) VALUES($1,$2,$3) RETURNING *', [params.id, session.userId, message]);
  await db.query('UPDATE conversations SET updated_at=now() WHERE id=$1', [params.id]);
  return NextResponse.json({ message: rows[0] }, { status: 201 });
}
