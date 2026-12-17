import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { currentSession } from '@/lib/session';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const session = currentSession();
  if (!session) return NextResponse.json({ error: 'Sign in required.' }, { status: 401 });
  const cloud = process.env.CLOUDINARY_CLOUD_NAME; const key = process.env.CLOUDINARY_API_KEY; const secret = process.env.CLOUDINARY_API_SECRET;
  if (!cloud || !key || !secret) return NextResponse.json({ error: 'Media storage is not configured.' }, { status: 503 });
  const file = (await request.formData()).get('file');
  if (!(file instanceof File) || file.size < 1 || file.size > 50 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm', 'application/pdf'].includes(file.type)) return NextResponse.json({ error: 'Upload an image, video, or PDF up to 50 MB.' }, { status: 400 });
  const timestamp = Math.floor(Date.now() / 1000).toString(); const folder = `career-platform/${session.userId}/posts`;
  const signature = createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest('hex');
  const form = new FormData(); form.append('file', file); form.append('api_key', key); form.append('timestamp', timestamp); form.append('folder', folder); form.append('signature', signature);
  const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloud)}/auto/upload`, { method: 'POST', body: form });
  const result = await response.json();
  if (!response.ok) return NextResponse.json({ error: 'Media upload failed.' }, { status: 502 });
  return NextResponse.json({ url: result.secure_url, mediaType: file.type.startsWith('video/') ? 'video' : file.type === 'application/pdf' ? 'document' : 'image' });
}
