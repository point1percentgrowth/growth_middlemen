import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session || !['admin', 'employer'].includes(session.role)) return NextResponse.json({ error: 'Employer or admin sign in required.' }, { status: 403 });
  const body = await request.json().catch(() => ({})) as { to?: unknown; subject?: unknown; text?: unknown };
  const to = typeof body.to === 'string' ? body.to.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim().slice(0, 200) : '';
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 10000) : '';
  if (!/^\S+@\S+\.\S+$/.test(to) || !subject || !text) return NextResponse.json({ error: 'Recipient, subject, and message are required.' }, { status: 400 });
  const apiKey = process.env.RESEND_API_KEY; const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) return NextResponse.json({ error: 'Domain email is not configured. Add RESEND_API_KEY and RESEND_FROM_EMAIL.' }, { status: 503 });
  const response = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' }, body: JSON.stringify({ from, to: [to], subject, text }) });
  const result = await response.json().catch(() => ({})) as { id?: string; message?: string };
  await db.query('INSERT INTO email_logs(user_id,recipient,subject,provider_id,status,error) VALUES($1,$2,$3,$4,$5,$6)', [session.userId, to, subject, result.id || null, response.ok ? 'sent' : 'failed', response.ok ? null : result.message || 'Email provider error']);
  if (!response.ok) return NextResponse.json({ error: result.message || 'Email could not be sent.' }, { status: 502 });
  return NextResponse.json({ id: result.id, status: 'sent' });
}
