import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';

export const COOKIE_NAME = 'career_session';
const TTL = 60 * 60 * 24 * 7;

function signature(payload: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET must be at least 32 characters');
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createSession(userId: string, role: string) {
  const payload = Buffer.from(JSON.stringify({ userId, role, exp: Math.floor(Date.now() / 1000) + TTL })).toString('base64url');
  return `${payload}.${signature(payload)}`;
}

export function verifySession(token?: string | null): { userId: string; role: string } | null {
  if (!token) return null;
  const [payload, supplied] = token.split('.');
  if (!payload || !supplied) return null;
  const expected = signature(payload);
  const a = Buffer.from(supplied); const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(Uint8Array.from(a), Uint8Array.from(b))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return typeof data.userId === 'string' && data.exp > Date.now() / 1000 ? { userId: data.userId, role: data.role } : null;
  } catch { return null; }
}

export function currentSession() { return verifySession(cookies().get(COOKIE_NAME)?.value); }

export const sessionCookieOptions = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' as const, path: '/', maxAge: TTL };
