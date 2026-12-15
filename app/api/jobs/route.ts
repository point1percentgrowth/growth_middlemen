import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const filters: Array<[string, unknown]> = [];
  const add = (clause: string, value: unknown) => filters.push([clause, value]);

  add("j.status = 'open'", undefined);
  const q = params.get('q')?.trim();
  const location = params.get('location')?.trim();
  if (q) add('(j.title ILIKE $VALUE OR j.description ILIKE $VALUE)', `%${q}%`);
  if (location) add('j.location ILIKE $VALUE', `%${location}%`);
  for (const field of ['category', 'work_mode', 'employment_type', 'experience_level'] as const) {
    const value = params.get(field);
    if (value) add(`j.${field} = $VALUE`, value);
  }
  const minSalary = Number(params.get('min_salary'));
  if (params.has('min_salary') && Number.isFinite(minSalary)) add('j.salary_max >= $VALUE', minSalary);
  const postedWithin = Number(params.get('posted_within'));
  if (params.has('posted_within') && Number.isFinite(postedWithin) && postedWithin > 0) {
    add("j.created_at >= now() - ($VALUE * interval '1 day')", postedWithin);
  }

  const values: unknown[] = [];
  const where = filters.map(([clause, value]) => {
    if (value === undefined) return clause;
    values.push(value);
    const placeholder = `$${values.length}`;
    return clause.replaceAll('$VALUE', placeholder);
  }).join(' AND ');
  const orderBy = params.get('sort') === 'salary'
    ? 'j.salary_max DESC NULLS LAST'
    : params.get('sort') === 'relevance'
      ? 'j.views DESC'
      : 'j.created_at DESC';

  const { rows } = await db.query(
    `SELECT j.*, row_to_json(c) AS companies FROM jobs j JOIN companies c ON c.id=j.company_id WHERE ${where} ORDER BY ${orderBy} LIMIT 60`,
    values
  );
  return NextResponse.json({ jobs: rows });
}
