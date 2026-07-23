import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function POST() {
  const client = await createClient();
  if (!client) {
    return Response.json({ error: 'Supabase client unavailable' }, { status: 503 });
  }

  await client.auth.signOut();
  redirect('/login');
}

export async function GET() {
  // GET endpoint for easier logout trigger
  const client = await createClient();
  if (client) {
    await client.auth.signOut();
  }
  redirect('/login');
}
