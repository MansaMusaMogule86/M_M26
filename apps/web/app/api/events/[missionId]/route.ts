import { NextRequest } from 'next/server';

const FALLBACK_ORGANIZATION_ID = '00000000-0000-0000-0000-000000000001';
const FALLBACK_USER_ID = '00000000-0000-0000-0000-000000000001';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ missionId: string }> }) {
  const { missionId } = await params;
  try {
    const response = await fetch(
      `${process.env.MOGULS_API_URL ?? 'http://localhost:4000'}/v1/missions/${encodeURIComponent(missionId)}/events`,
      {
        headers: {
          'x-organization-id': process.env.DEFAULT_ORGANIZATION_ID ?? FALLBACK_ORGANIZATION_ID,
          'x-user-id': process.env.DEFAULT_USER_ID ?? FALLBACK_USER_ID,
        },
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
