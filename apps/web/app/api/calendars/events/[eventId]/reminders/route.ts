import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

export async function GET(
  request: NextRequest,
  { params }: { params: { eventId: string } }
) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: reminders, error } = await supabase
      .from('event_reminders')
      .select('*')
      .eq('event_id', params.eventId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ reminders });
  } catch (err) {
    console.error('GET reminders error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { eventId: string } }
) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { minutes_before, delivery_channel, user_id } = body;

    if (!minutes_before || !delivery_channel || !user_id) {
      return NextResponse.json(
        { error: 'minutes_before, delivery_channel, and user_id are required' },
        { status: 400 }
      );
    }

    const { data: reminder, error } = await supabase
      .from('event_reminders')
      .insert({
        event_id: params.eventId,
        user_id,
        minutes_before,
        delivery_channel,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ reminder });
  } catch (err) {
    console.error('POST reminder error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
