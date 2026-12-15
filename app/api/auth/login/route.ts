import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { checkPassword } from '@/lib/password';
import { COOKIE_NAME, createSession, sessionCookieOptions } from '@/lib/session';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  const { email, password } = await request.json();
  if (typeof email !== 'string' || typeof password !== 'string') return NextResponse.json({ error: 'Invalid credentials' }, { status: 400 });
  const { rows } = await db.query('SELECT id,email,full_name,role,avatar_url,created_at,password_hash FROM users WHERE email=$1', [email.trim().toLowerCase()]);
  const user = rows[0];
<<<<<<< HEAD
  const passwordMatches = user?.password_hash?.startsWith('bcrypt:')
    ? (await db.query('SELECT crypt($1, $2) = $2 AS valid', [password, user.password_hash.slice('bcrypt:'.length)])).rows[0]?.valid === true
    : user ? await checkPassword(password, user.password_hash) : false;
  if (!user || !passwordMatches) return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
=======
  if (!user || !(await checkPassword(password, user.password_hash))) return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
>>>>>>> 3fe5402393f8e372bec6da30ead5104fcdafe35d
  delete user.password_hash;
  const response = NextResponse.json({ user });
  response.cookies.set(COOKIE_NAME, createSession(user.id, user.role), sessionCookieOptions);
  return response;
}
