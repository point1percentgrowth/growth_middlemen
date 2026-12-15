import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';
export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  const cloud = process.env.CLOUDINARY_CLOUD_NAME;
  const key = process.env.CLOUDINARY_API_KEY;
  const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return NextResponse.json({ error: 'Image storage is not configured' }, { status: 503 });
  const file = (await request.formData()).get('file');
  if (!(file instanceof File) || file.size < 1 || file.size > 5 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return NextResponse.json({ error: 'Upload a JPG, PNG, or WebP image up to 5 MB' }, { status: 400 });
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const folder = `career-platform/${session.userId}`;
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
  const body = new FormData();
  body.append('file', file); body.append('api_key', key); body.append('timestamp', timestamp); body.append('folder', folder); body.append('signature', signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/image/upload`, { method: 'POST', body });
  const result = await response.json();
  if (!response.ok) return NextResponse.json({ error: 'Image upload failed' }, { status: 502 });
  return NextResponse.json({ url: result.secure_url });
}
