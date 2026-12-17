import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function GET() {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const { rows } = await db.query(`SELECT c.id,c.updated_at,
    json_agg(json_build_object('id',u.id,'full_name',u.full_name,'email',u.email)) FILTER (WHERE u.id<>$1) AS members,
    (SELECT body FROM messages m WHERE m.conversation_id=c.id ORDER BY created_at DESC LIMIT 1) AS last_message
    FROM conversations c JOIN conversation_members cm ON cm.conversation_id=c.id JOIN users u ON u.id=cm.user_id
    WHERE c.id IN (SELECT conversation_id FROM conversation_members WHERE user_id=$1)
    GROUP BY c.id ORDER BY c.updated_at DESC`, [session.userId]);
  return NextResponse.json({ conversations: rows });
}

export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { userId?: unknown };
  if (typeof body.userId !== 'string' || body.userId === session.userId) return NextResponse.json({ error: 'Choose another user.' }, { status: 400 });
  const existing = await db.query(`SELECT c.id FROM conversations c JOIN conversation_members a ON a.conversation_id=c.id JOIN conversation_members b ON b.conversation_id=c.id WHERE a.user_id=$1 AND b.user_id=$2 AND (SELECT count(*) FROM conversation_members x WHERE x.conversation_id=c.id)=2 LIMIT 1`, [session.userId, body.userId]);
  if (existing.rows[0]) return NextResponse.json({ id: existing.rows[0].id });
  const client = await db.connect();
  try { await client.query('BEGIN'); const conversation = (await client.query('INSERT INTO conversations DEFAULT VALUES RETURNING id')).rows[0]; await client.query('INSERT INTO conversation_members(conversation_id,user_id) VALUES($1,$2),($1,$3)', [conversation.id, session.userId, body.userId]); await client.query('COMMIT'); return NextResponse.json({ id: conversation.id }, { status: 201 }); }
  catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
}
