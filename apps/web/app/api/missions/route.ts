import { NextRequest } from 'next/server';
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await fetch(`${process.env.MOGULS_API_URL ?? 'http://localhost:4000'}/v1/missions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-organization-id': process.env.DEFAULT_ORGANIZATION_ID ?? '00000000-0000-0000-0000-000000000001',
        'x-user-id': process.env.DEFAULT_USER_ID ?? '00000000-0000-0000-0000-000000000001',
      },
      body: JSON.stringify(body),
    });
    const text = await response.text();
    return new Response(text, { status: response.status, headers: { 'content-type': 'application/json' } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
