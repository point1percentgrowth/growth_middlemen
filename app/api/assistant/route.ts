import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { message?: unknown; history?: unknown };
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message || message.length > 1000) return NextResponse.json({ error: 'Enter a message up to 1000 characters.' }, { status: 400 });

    const serviceUrl = process.env.AI_SERVICE_URL;
    const serviceKey = process.env.AI_SERVICE_KEY;
    if (!serviceUrl || !serviceKey) return NextResponse.json({ reply: 'The assistant is not configured yet. Please try again later.' }, { status: 503 });

    const response = await fetch(new URL('/assistant', serviceUrl), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-internal-key': serviceKey },
      body: JSON.stringify({ message, history: Array.isArray(body.history) ? body.history : [] }),
      cache: 'no-store',
    });
    if (!response.ok) return NextResponse.json({ reply: 'The assistant is temporarily unavailable.' }, { status: 502 });
    const result = await response.json() as { reply?: string };
    return NextResponse.json({ reply: result.reply || 'I could not answer that right now.' });
  } catch {
    return NextResponse.json({ reply: 'The assistant is temporarily unavailable.' }, { status: 502 });
  }
}
