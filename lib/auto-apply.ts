import { db } from '@/lib/db';

export type AutoApplySettings = { enabled: boolean; minimumMatchScore: number; dailyLimit: number; requireApproval: boolean };

export async function runAutoApply(seekerId: string, settings: AutoApplySettings) {
  if (!settings.enabled) return [];
  const serviceUrl = process.env.AI_SERVICE_URL;
  const serviceKey = process.env.AI_SERVICE_KEY;
  if (!serviceUrl || !serviceKey) throw new Error('AI matching service is not configured.');
  const profile = (await db.query('SELECT p.*, COALESCE(array_agg(cs.skill) FILTER (WHERE cs.skill IS NOT NULL), ARRAY[]::text[]) AS skills FROM job_seeker_profiles p LEFT JOIN candidate_skills cs ON cs.seeker_id=p.user_id WHERE p.user_id=$1 GROUP BY p.id', [seekerId])).rows[0];
  if (!profile) throw new Error('Complete your seeker profile first.');
  const jobs = (await db.query(`SELECT j.* FROM jobs j WHERE j.status='open' AND NOT EXISTS (SELECT 1 FROM auto_apply_runs r WHERE r.job_id=j.id AND r.seeker_id=$1) AND NOT EXISTS (SELECT 1 FROM applications a WHERE a.job_id=j.id AND a.seeker_id=$1) ORDER BY j.created_at DESC LIMIT 50`, [seekerId])).rows;
  const todayCount = Number((await db.query("SELECT count(*)::int AS count FROM auto_apply_runs WHERE seeker_id=$1 AND action='applied' AND created_at >= current_date", [seekerId])).rows[0].count);
  let remaining = Math.max(0, settings.dailyLimit - todayCount);
  const results: Array<Record<string, unknown>> = [];
  for (const job of jobs) {
    if (remaining <= 0) break;
    const matchResponse = await fetch(new URL('/match', serviceUrl), { method: 'POST', headers: { 'content-type': 'application/json', 'x-internal-key': serviceKey }, body: JSON.stringify({ profile: [profile.headline, profile.summary, profile.education, profile.preferred_role].filter(Boolean).join('\n'), skills: profile.skills, job_title: job.title, job_description: job.description, job_skills: job.skills || '' }), cache: 'no-store' });
    if (!matchResponse.ok) continue;
    const match = await matchResponse.json() as { score?: number; matched_skills?: string[] };
    const score = Math.max(0, Math.min(100, Number(match.score) || 0));
    if (score < settings.minimumMatchScore) {
      await db.query('INSERT INTO auto_apply_runs(seeker_id,job_id,match_score,action,reason) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [seekerId, job.id, score, 'skipped', 'Below configured match score']);
      continue;
    }
    if (settings.requireApproval) {
      await db.query('INSERT INTO auto_apply_runs(seeker_id,job_id,match_score,action,reason) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [seekerId, job.id, score, 'suggested', `Matched skills: ${(match.matched_skills || []).join(', ')}`]);
      results.push({ job_id: job.id, title: job.title, score, action: 'suggested' });
      continue;
    }
    const application = (await db.query('INSERT INTO applications(job_id,seeker_id,resume_url) SELECT $1,$2,resume_url FROM job_seeker_profiles WHERE user_id=$2 ON CONFLICT(job_id,seeker_id) DO NOTHING RETURNING id', [job.id, seekerId])).rows[0];
    await db.query('INSERT INTO auto_apply_runs(seeker_id,job_id,match_score,action,application_id) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [seekerId, job.id, score, application?.id ? 'applied' : 'failed', application?.id || null]);
    results.push({ job_id: job.id, title: job.title, score, action: application?.id ? 'applied' : 'failed' });
    if (application?.id) remaining -= 1;
  }
  return results;
}
