import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export const runtime = 'nodejs';

export async function GET(_request: NextRequest, { params }: { params: { id: string } }) {
  const { rows } = await db.query(
    'SELECT j.*, row_to_json(c) AS companies FROM jobs j JOIN companies c ON c.id=j.company_id WHERE j.id=$1 LIMIT 1',
    [params.id]
  );
  if (!rows[0]) return NextResponse.json({ error: 'Job not found.' }, { status: 404 });
  return NextResponse.json({ job: rows[0] });
}
