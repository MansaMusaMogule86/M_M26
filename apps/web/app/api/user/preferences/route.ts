import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userId = request.nextUrl.searchParams.get('user_id');
    if (!userId) {
      return NextResponse.json(
        { error: 'user_id is required' },
        { status: 400 }
      );
    }

    const { data: preferences, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (!preferences) {
      // Return defaults if not found
      return NextResponse.json({
        preferences: {
          user_id: userId,
          timezone: 'Asia/Dubai',
          use_24h_format: true,
          locale: 'en-US',
        },
      });
    }

    return NextResponse.json({ preferences });
  } catch (err) {
    console.error('GET preferences error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { user_id, timezone, use_24h_format, locale } = body;

    if (!user_id) {
      return NextResponse.json(
        { error: 'user_id is required' },
        { status: 400 }
      );
    }

    const { data: preferences, error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id,
        timezone: timezone || 'Asia/Dubai',
        use_24h_format: use_24h_format !== undefined ? use_24h_format : true,
        locale: locale || 'en-US',
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ preferences });
  } catch (err) {
    console.error('POST preferences error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
