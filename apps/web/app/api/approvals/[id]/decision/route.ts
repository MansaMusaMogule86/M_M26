import { NextRequest } from 'next/server';

const FALLBACK_ORGANIZATION_ID = '00000000-0000-0000-0000-000000000001';
const FALLBACK_USER_ID = '00000000-0000-0000-0000-000000000001';

type DecisionBody = { decision: 'approved' | 'rejected'; reason?: string };

function parseBody(body: unknown): DecisionBody | null {
  if (typeof body !== 'object' || body === null) return null;
  const { decision, reason } = body as Record<string, unknown>;
  if (decision !== 'approved' && decision !== 'rejected') return null;
  if (reason !== undefined && typeof reason !== 'string') return null;
  return reason === undefined ? { decision } : { decision, reason };
}

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let payload: DecisionBody | null = null;
  try {
    payload = parseBody(await request.json());
  } catch {
    payload = null;
  }
  if (!payload) {
    return Response.json(
      { error: "Body must be JSON with decision: 'approved' | 'rejected' and an optional reason string." },
      { status: 400 },
    );
  }
  try {
    const response = await fetch(
      `${process.env.MOGULS_API_URL ?? 'http://localhost:4000'}/v1/approvals/${encodeURIComponent(id)}/decision`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-organization-id': process.env.DEFAULT_ORGANIZATION_ID ?? FALLBACK_ORGANIZATION_ID,
          'x-user-id': process.env.DEFAULT_USER_ID ?? FALLBACK_USER_ID,
        },
        body: JSON.stringify(payload),
        cache: 'no-store',
      },
    );
    const text = await response.text();
    return new Response(text, { status: response.status, headers: { 'content-type': 'application/json' } });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : 'Orchestrator unreachable' },
      { status: 502 },
    );
  }
}
