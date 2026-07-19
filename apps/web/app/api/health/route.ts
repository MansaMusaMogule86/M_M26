export async function GET() {
  return Response.json({ service: 'web', status: 'ok', time: new Date().toISOString() });
}
