import { NextRequest } from 'next/server';

const ORG = process.env.DEFAULT_ORGANIZATION_ID ?? '00000000-0000-0000-0000-000000000001';
const USER = process.env.DEFAULT_USER_ID ?? '00000000-0000-0000-0000-000000000001';
const BASE = process.env.MOGULS_API_URL ?? 'http://localhost:4000';

function headers() {
  return { 'content-type': 'application/json', 'x-organization-id': ORG, 'x-user-id': USER };
}

// PATCH /api/missions/:id  -> governed state control (pause|resume|cancel)
// GET  /api/missions/:id/usage -> cost/usage records
export async function PATCH(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const body = await request.json().catch(() => ({}));
    const action = String((body as { action?: string }).action ?? '');
    const map: Record<string, string> = {
      pause: 'pause',
      resume: 'resume',
      cancel: 'cancel',
    };
    if (!map[action]) return Response.json({ error: 'action must be pause|resume|cancel' }, { status: 400 });
    const response = await fetch(`${BASE}/v1/missions/${encodeURIComponent(id)}/${action}`, {
      method: 'POST',
      headers: headers(),
    });
    const text = await response.text();
    return new Response(text, { status: response.status, headers: { 'content-type': 'application/json' } });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}

export async function GET(request: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await ctx.params;
    const url = new URL(request.url);
    if (url.pathname.endsWith('/usage')) {
      const response = await fetch(`${BASE}/v1/missions/${encodeURIComponent(id)}/usage`, {
        headers: headers(),
      });
      const text = await response.text();
      return new Response(text, { status: response.status, headers: { 'content-type': 'application/json' } });
    }
    return Response.json({ error: 'unknown sub-resource' }, { status: 404 });
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
