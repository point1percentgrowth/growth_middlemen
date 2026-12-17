import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword } from '@/lib/password';
import { COOKIE_NAME, createSession, sessionCookieOptions } from '@/lib/session';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  const { email, password, fullName, role, companyName } = await request.json();
  if (typeof email !== 'string' || !/^\S+@\S+\.\S+$/.test(email) || typeof password !== 'string' || password.length < 12 || typeof fullName !== 'string' || !fullName.trim() || !['seeker', 'employer'].includes(role) || (role === 'employer' && !companyName?.trim())) {
    return NextResponse.json({ error: 'Enter valid details and a password of at least 12 characters.' }, { status: 400 });
  }
  let client;
  try {
    client = await db.connect();
    await client.query('BEGIN');
    const user = (await client.query('INSERT INTO users(email,password_hash,full_name,role) VALUES($1,$2,$3,$4) RETURNING id,email,full_name,role,avatar_url,created_at', [email.trim().toLowerCase(), await hashPassword(password), fullName.trim(), role])).rows[0];
    if (role === 'employer') {
      const company = (await client.query('INSERT INTO companies(owner_id,name) VALUES($1,$2) RETURNING id', [user.id, companyName.trim()])).rows[0];
      await client.query('INSERT INTO recruiter_profiles(user_id,company_id) VALUES($1,$2)', [user.id, company.id]);
    } else await client.query('INSERT INTO job_seeker_profiles(user_id) VALUES($1)', [user.id]);
    await client.query('COMMIT');
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set(COOKIE_NAME, createSession(user.id, user.role), sessionCookieOptions);
    return response;
  } catch (error: any) {
    if (client) await client.query('ROLLBACK').catch(() => undefined);
    return NextResponse.json({ error: error?.code === '23505' ? 'An account with this email already exists.' : 'Could not create account.' }, { status: error?.code === '23505' ? 409 : 500 });
  } finally { client?.release(); }
}
