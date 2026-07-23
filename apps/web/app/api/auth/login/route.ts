import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export async function POST(request: Request) {
  const client = await createClient();
  if (!client) {
    return Response.json({ error: 'Supabase client unavailable' }, { status: 503 });
  }

  const { email, password } = await request.json();

  if (!email || !password) {
    return Response.json({ error: 'Email and password required' }, { status: 400 });
  }

  const { data, error } = await client.auth.signInWithPassword({ email, password });

  if (error) {
    return Response.json({ error: error.message }, { status: 401 });
  }

  if (!data.session) {
    return Response.json({ error: 'No session returned' }, { status: 500 });
  }

  // Session will be written to cookie by proxy.ts
  return Response.json({ success: true, user: data.user });
}

export async function GET() {
  // Redirect to login UI page
  redirect('/login');
}
