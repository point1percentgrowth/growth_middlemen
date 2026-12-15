import { NextRequest, NextResponse } from 'next/server';

async function validSession(token: string | undefined) {
  if (!token || !process.env.SESSION_SECRET) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  try {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.SESSION_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify']);
    const bytes = Uint8Array.from(atob(signature.replace(/-/g, '+').replace(/_/g, '/')), (char) => char.charCodeAt(0));
    if (!await crypto.subtle.verify('HMAC', key, bytes, new TextEncoder().encode(payload))) return false;
    const data = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return data.exp > Date.now() / 1000;
  } catch { return false; }
}

export async function middleware(request: NextRequest) {
  if (await validSession(request.cookies.get('career_session')?.value)) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(login);
}
export const config = { matcher: ['/dashboard/:path*', '/employer/:path*', '/admin/:path*', '/notifications/:path*'] };
