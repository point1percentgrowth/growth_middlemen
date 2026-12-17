import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';
import { runAutoApply } from '@/lib/auto-apply';

export const runtime = 'nodejs';

async function seeker() {
  const session = currentSession();
  if (!session || session.role !== 'seeker') return null;
  return session;
}

export async function GET() {
  const session = await seeker();
  if (!session) return NextResponse.json({ error: 'Job seeker sign in required.' }, { status: 401 });
  const settings = (await db.query('SELECT * FROM auto_apply_settings WHERE user_id=$1', [session.userId])).rows[0] || {
    user_id: session.userId, enabled: false, minimum_match_score: 70, daily_limit: 5, require_approval: true,
  };
  const runs = (await db.query('SELECT r.*, j.title FROM auto_apply_runs r JOIN jobs j ON j.id=r.job_id WHERE r.seeker_id=$1 ORDER BY r.created_at DESC LIMIT 20', [session.userId])).rows;
  return NextResponse.json({ settings, runs });
}

export async function POST(request: NextRequest) {
  const session = await seeker();
  if (!session) return NextResponse.json({ error: 'Job seeker sign in required.' }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { enabled?: boolean; minimumMatchScore?: number; dailyLimit?: number; requireApproval?: boolean; run?: boolean };
  const current = (await db.query('SELECT * FROM auto_apply_settings WHERE user_id=$1', [session.userId])).rows[0];
  const values = {
    enabled: typeof body.enabled === 'boolean' ? body.enabled : current?.enabled ?? false,
    minimumMatchScore: Number.isFinite(body.minimumMatchScore) ? Math.max(0, Math.min(100, Number(body.minimumMatchScore))) : current?.minimum_match_score ?? 70,
    dailyLimit: Number.isFinite(body.dailyLimit) ? Math.max(1, Math.min(50, Number(body.dailyLimit))) : current?.daily_limit ?? 5,
    requireApproval: typeof body.requireApproval === 'boolean' ? body.requireApproval : current?.require_approval ?? true,
  };
  await db.query(`INSERT INTO auto_apply_settings(user_id, enabled, minimum_match_score, daily_limit, require_approval)
    VALUES($1,$2,$3,$4,$5) ON CONFLICT(user_id) DO UPDATE SET enabled=EXCLUDED.enabled, minimum_match_score=EXCLUDED.minimum_match_score, daily_limit=EXCLUDED.daily_limit, require_approval=EXCLUDED.require_approval, updated_at=now()`,
    [session.userId, values.enabled, values.minimumMatchScore, values.dailyLimit, values.requireApproval]);
  if (!body.run) return NextResponse.json({ settings: values });
  if (!values.enabled) return NextResponse.json({ error: 'Enable auto-apply before running it.' }, { status: 400 });

  let results;
  try { results = await runAutoApply(session.userId, values); }
  catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Auto-apply failed.' }, { status: 503 }); }
  return NextResponse.json({ settings: values, results });
}
