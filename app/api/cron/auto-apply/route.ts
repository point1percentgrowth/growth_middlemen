import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { runAutoApply } from '@/lib/auto-apply';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  const authorization = request.headers.get('authorization');
  const expected = process.env.CRON_SECRET;
  if (!expected || authorization !== `Bearer ${expected}`) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const settings = (await db.query('SELECT user_id, enabled, minimum_match_score, daily_limit, require_approval FROM auto_apply_settings WHERE enabled=true')).rows;
  const results = [];
  for (const setting of settings) {
    try {
      const items = await runAutoApply(setting.user_id, { enabled: setting.enabled, minimumMatchScore: setting.minimum_match_score, dailyLimit: setting.daily_limit, requireApproval: setting.require_approval });
      results.push({ user_id: setting.user_id, count: items.length });
    } catch (error) { results.push({ user_id: setting.user_id, error: error instanceof Error ? error.message : 'Auto-apply failed.' }); }
  }
  return NextResponse.json({ processed: settings.length, results });
}
