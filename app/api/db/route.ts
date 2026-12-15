import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

const columns: Record<string, Set<string>> = {
  users: new Set(['id', 'email', 'full_name', 'role', 'avatar_url', 'created_at']),
  companies: new Set(['id', 'owner_id', 'name', 'logo_url', 'industry', 'location', 'size', 'website', 'description', 'culture', 'benefits', 'is_verified', 'is_demo', 'created_at']),
  recruiter_profiles: new Set(['id', 'user_id', 'company_id', 'job_title', 'created_at']),
  job_seeker_profiles: new Set(['id', 'user_id', 'headline', 'summary', 'resume_url', 'experience_level', 'education', 'portfolio_url', 'linkedin_url', 'preferred_role', 'preferred_industry', 'preferred_employment_type', 'preferred_location_type', 'availability', 'years_experience', 'created_at']),
  candidate_skills: new Set(['id', 'seeker_id', 'skill', 'created_at']),
  jobs: new Set(['id', 'company_id', 'title', 'description', 'responsibilities', 'skills', 'qualifications', 'category', 'location', 'work_mode', 'employment_type', 'experience_level', 'salary_min', 'salary_max', 'application_deadline', 'status', 'views', 'is_demo', 'demo_key', 'created_at']),
  applications: new Set(['id', 'job_id', 'seeker_id', 'cover_letter', 'resume_url', 'status', 'employer_notes', 'created_at', 'updated_at']),
  saved_jobs: new Set(['id', 'job_id', 'seeker_id', 'created_at']),
  notifications: new Set(['id', 'user_id', 'title', 'body', 'type', 'link', 'is_read', 'created_at']),
  interviews: new Set(['id', 'application_id', 'scheduled_at', 'stage', 'meeting_link', 'notes', 'created_at']),
  reports: new Set(['id', 'reporter_id', 'target_type', 'target_id', 'reason', 'status', 'created_at']),
};

type Filter = { column: string; op: 'eq' | 'ilike' | 'gte' | 'in'; value: unknown };
type Query = { table: string; action: 'select' | 'insert' | 'update' | 'delete'; filters?: Filter[]; order?: { column: string; ascending: boolean }; limit?: number; values?: Record<string, unknown> | Record<string, unknown>[]; single?: boolean; count?: boolean };

async function getIdentity() {
  let session;
  try { session = currentSession(); } catch { return null; }
  if (!session) return null;
  const { rows } = await db.query('SELECT id, role FROM users WHERE id=$1', [session.userId]);
  return rows[0] as { id: string; role: string } | undefined;
}

function addFilter(where: string[], values: unknown[], filter: Filter, table: string) {
  const [relation, name] = filter.column.includes('.') ? filter.column.split('.') : [table, filter.column];
  const allowed = columns[relation];
  if (!allowed?.has(name)) throw new Error('Unsupported filter column.');
  const field = relation !== table && table === 'applications' && relation === 'jobs'
    ? `j.${name}`
    : `t.${name}`;
  values.push(filter.value);
  const parameter = `$${values.length}`;
  if (filter.op === 'in') where.push(`${field} = ANY(${parameter})`);
  else if (filter.op === 'ilike') where.push(`${field} ILIKE ${parameter}`);
  else if (filter.op === 'gte') where.push(`${field} >= ${parameter}`);
  else where.push(`${field} = ${parameter}`);
}

function ownerScope(table: string, user: { id: string; role: string } | null, action: Query['action']) {
  if (table === 'jobs') {
    if (user?.role === 'admin') return null;
    if (user?.role === 'employer') return 't.company_id IN (SELECT id FROM companies WHERE owner_id = $SCOPE)';
    return action === 'select' ? "t.status = 'open'" : 'FALSE';
  }
  if (table === 'companies') {
    if (user?.role === 'admin' || action === 'select') return null;
    return user?.role === 'employer' ? 't.owner_id = $SCOPE' : 'FALSE';
  }
  if (table === 'users') return user?.role === 'admin' ? null : 'FALSE';
  if (table === 'job_seeker_profiles' || table === 'candidate_skills') {
    return user ? (user.role === 'admin' || (table === 'job_seeker_profiles' ? action === 'select' : action === 'select') ? null : `t.${table === 'job_seeker_profiles' ? 'user_id' : 'seeker_id'} = $SCOPE`) : 'FALSE';
  }
  if (!user) return 'FALSE';
  if (user.role === 'admin') return null;
  if (table === 'recruiter_profiles') return user.role === 'employer' ? 't.user_id = $SCOPE' : 'FALSE';
  if (table === 'applications') {
    if (user.role === 'seeker') return 't.seeker_id = $SCOPE';
    if (user.role === 'employer') return 't.job_id IN (SELECT j2.id FROM jobs j2 JOIN companies c2 ON c2.id=j2.company_id WHERE c2.owner_id=$SCOPE)';
    return 'FALSE';
  }
  if (table === 'saved_jobs') return user.role === 'seeker' ? 't.seeker_id = $SCOPE' : 'FALSE';
  if (table === 'notifications') return 't.user_id = $SCOPE';
  if (table === 'interviews') return user.role === 'employer'
    ? 't.application_id IN (SELECT a.id FROM applications a JOIN jobs j2 ON j2.id=a.job_id JOIN companies c2 ON c2.id=j2.company_id WHERE c2.owner_id=$SCOPE)'
    : 't.application_id IN (SELECT a.id FROM applications a WHERE a.seeker_id=$SCOPE)';
  if (table === 'reports') return 'FALSE';
  return 'FALSE';
}

function id(name: string) { return `"${name.replace(/"/g, '""')}"`; }

export async function POST(request: NextRequest) {
  try {
    const query = await request.json() as Query;
    if (!query.table || !columns[query.table] || !['select', 'insert', 'update', 'delete'].includes(query.action)) {
      return NextResponse.json({ data: null, error: { message: 'Unsupported database operation.' } }, { status: 400 });
    }
    const identity = await getIdentity() || null;
    const scope = ownerScope(query.table, identity, query.action);
    if (scope === 'FALSE') return NextResponse.json({ data: null, error: { message: 'Not authorized.' } }, { status: 403 });
    const table = id(query.table);

    if (query.action === 'insert') {
      if (!identity || (query.table === 'users' && identity.role !== 'admin')) throw new Error('Sign in is required.');
      const items = Array.isArray(query.values) ? query.values : [query.values || {}];
      if (items.length > 100) throw new Error('Too many rows.');
      const inserted = [];
      for (const item of items) {
        const row = { ...item };
        if (query.table === 'companies') {
          if (identity.role !== 'employer' && identity.role !== 'admin') throw new Error('Not authorized.');
          if (identity.role !== 'admin') row.owner_id = identity.id;
        }
        if (query.table === 'jobs') {
          if (identity.role !== 'employer' && identity.role !== 'admin') throw new Error('Not authorized.');
          if (identity.role !== 'admin') {
            const ownCompany = await db.query('SELECT 1 FROM companies WHERE id=$1 AND owner_id=$2', [row.company_id, identity.id]);
            if (!ownCompany.rowCount) throw new Error('Not authorized.');
          }
        }
        if (query.table === 'applications' && identity.role !== 'seeker') throw new Error('Not authorized.');
        if (query.table === 'job_seeker_profiles' && identity.role !== 'seeker' && identity.role !== 'admin') throw new Error('Not authorized.');
        if ((query.table === 'candidate_skills' || query.table === 'saved_jobs') && identity.role !== 'seeker') throw new Error('Not authorized.');
        if (query.table === 'recruiter_profiles') {
          if (identity.role !== 'employer' && identity.role !== 'admin') throw new Error('Not authorized.');
          if (identity.role !== 'admin') row.user_id = identity.id;
        }
        if (query.table === 'job_seeker_profiles') row.user_id = identity.id;
        if (query.table === 'candidate_skills' || query.table === 'saved_jobs') row.seeker_id = identity.id;
        if (query.table === 'applications') row.seeker_id = identity.id;
        if (query.table === 'notifications' && identity.role !== 'admin') {
          if (identity.role !== 'employer') throw new Error('Not authorized.');
          const belongsToApplicant = await db.query(
            'SELECT 1 FROM applications a JOIN jobs j ON j.id=a.job_id JOIN companies c ON c.id=j.company_id WHERE a.seeker_id=$1 AND c.owner_id=$2 LIMIT 1',
            [row.user_id, identity.id]
          );
          if (!belongsToApplicant.rowCount) throw new Error('Not authorized.');
        }
        if (query.table === 'interviews' && identity.role !== 'admin') {
          if (identity.role !== 'employer') throw new Error('Not authorized.');
          const ownsApplication = await db.query(
            'SELECT 1 FROM applications a JOIN jobs j ON j.id=a.job_id JOIN companies c ON c.id=j.company_id WHERE a.id=$1 AND c.owner_id=$2 LIMIT 1',
            [row.application_id, identity.id]
          );
          if (!ownsApplication.rowCount) throw new Error('Not authorized.');
        }
        for (const name of Object.keys(row)) if (!columns[query.table].has(name)) throw new Error(`Unsupported ${query.table} field: ${name}`);
        const names = Object.keys(row);
        if (!names.length) throw new Error('No values to insert.');
        const params = names.map((name) => row[name]);
        const sql = `INSERT INTO ${table} (${names.map(id).join(',')}) VALUES (${names.map((_, i) => `$${i + 1}`).join(',')}) RETURNING *`;
        inserted.push(...(await db.query(sql, params)).rows);
      }
      return NextResponse.json({ data: query.single ? inserted[0] || null : inserted, error: null });
    }

    const values: unknown[] = [];
    const where: string[] = [];
    if (scope) {
      values.push(identity?.id || null);
      where.push(scope.replaceAll('$SCOPE', `$${values.length}`));
    }
    for (const filter of query.filters || []) addFilter(where, values, filter, query.table);
    if (query.action === 'select') {
      const joins = query.table === 'jobs' ? ' LEFT JOIN companies c ON c.id=t.company_id'
        : query.table === 'applications' ? ' LEFT JOIN jobs j ON j.id=t.job_id LEFT JOIN users u ON u.id=t.seeker_id'
          : query.table === 'job_seeker_profiles' ? ' LEFT JOIN users u ON u.id=t.user_id LEFT JOIN LATERAL (SELECT json_agg(cs) AS skills FROM candidate_skills cs WHERE cs.seeker_id=t.user_id) s ON true'
            : '';
      if (query.count) {
        const result = await db.query(`SELECT COUNT(*)::int AS count FROM ${table} t${joins ? joins : ''}${where.length ? ` WHERE ${where.join(' AND ')}` : ''}`, values);
        return NextResponse.json({ data: null, count: result.rows[0].count, error: null });
      }
      const selection = query.table === 'jobs' ? 't.*, row_to_json(c) AS companies'
        : query.table === 'applications' ? 't.*, row_to_json(j) AS jobs, json_build_object(\'full_name\',u.full_name,\'email\',u.email) AS users'
          : query.table === 'job_seeker_profiles' ? 't.*, json_build_object(\'full_name\',u.full_name,\'email\',u.email) AS users, s.skills AS candidate_skills'
            : query.table === 'users' ? 't.id,t.email,t.full_name,t.role,t.avatar_url,t.created_at'
              : 't.*';
      const order = query.order && columns[query.table].has(query.order.column) ? ` ORDER BY t.${id(query.order.column)} ${query.order.ascending ? 'ASC' : 'DESC'}` : '';
      const limit = Math.min(Math.max(Number(query.limit) || 500, 1), 500);
      const result = await db.query(`SELECT ${selection} FROM ${table} t${joins}${where.length ? ` WHERE ${where.join(' AND ')}` : ''}${order} LIMIT ${limit}`, values);
      const data = query.single ? result.rows[0] || null : result.rows;
      return NextResponse.json({ data, error: null });
    }

    if (!identity) throw new Error('Sign in is required.');
    const mayWrite = query.table === 'companies' ? (query.action === 'update' && (identity.role === 'admin' || identity.role === 'employer'))
      : query.table === 'jobs' ? identity.role === 'admin' || identity.role === 'employer'
        : query.table === 'applications' ? query.action === 'update' && (identity.role === 'admin' || identity.role === 'employer')
          : query.table === 'job_seeker_profiles' ? identity.role === 'admin' || identity.role === 'seeker'
            : query.table === 'candidate_skills' || query.table === 'saved_jobs' ? identity.role === 'seeker'
              : query.table === 'notifications' ? true
                : query.table === 'interviews' ? identity.role === 'admin' || identity.role === 'employer'
                  : query.table === 'reports' ? identity.role === 'admin'
                    : false;
    if (!mayWrite) throw new Error('Not authorized.');
    if (query.action === 'delete') {
      const result = await db.query(`DELETE FROM ${table} t${where.length ? ` WHERE ${where.join(' AND ')}` : ''} RETURNING *`, values);
      return NextResponse.json({ data: result.rows, error: null });
    }
    const changes = query.values as Record<string, unknown> | undefined;
    if (!changes || Array.isArray(changes)) throw new Error('Invalid update values.');
    const blocked = new Set(['id', 'password_hash', 'owner_id', 'user_id', 'seeker_id']);
    if (query.table === 'jobs' && identity.role !== 'admin') blocked.add('company_id');
    if (query.table === 'companies' && identity.role !== 'admin') { blocked.add('is_verified'); blocked.add('is_demo'); }
    if (query.table === 'applications' && identity.role !== 'admin') {
      const allowed = new Set(identity.role === 'employer' ? ['status', 'updated_at', 'employer_notes'] : []);
      for (const name of Object.keys(changes)) if (!allowed.has(name)) throw new Error(`Unsupported update field: ${name}`);
    }
    if (query.table === 'notifications' && identity.role !== 'admin') {
      for (const name of Object.keys(changes)) if (name !== 'is_read') throw new Error(`Unsupported update field: ${name}`);
    }
    for (const name of Object.keys(changes)) if (!columns[query.table].has(name) || blocked.has(name)) throw new Error(`Unsupported update field: ${name}`);
    const keys = Object.keys(changes);
    if (!keys.length) throw new Error('No values to update.');
    const params = [...values, ...keys.map((key) => changes[key])];
    const set = keys.map((key, i) => `${id(key)}=$${values.length + i + 1}`).join(',');
    const result = await db.query(`UPDATE ${table} t SET ${set}${where.length ? ` WHERE ${where.join(' AND ')}` : ''} RETURNING *`, params);
    return NextResponse.json({ data: result.rows, error: null });
  } catch (error: any) {
    return NextResponse.json({ data: null, error: { message: error?.message || 'Database request failed.' } }, { status: error?.message === 'Not authorized.' ? 403 : 400 });
  }
}
