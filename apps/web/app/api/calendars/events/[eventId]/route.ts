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

    const { data: event, error } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', params.eventId)
      .single();

    if (error || !event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Fetch participants
    const { data: participants } = await supabase
      .from('event_participants')
      .select('*')
      .eq('event_id', params.eventId);

    // Fetch resources
    const { data: resources } = await supabase
      .from('event_resources')
      .select('*')
      .eq('event_id', params.eventId);

    return NextResponse.json({
      event: {
        ...event,
        participants: participants || [],
        resources: resources || [],
      },
    });
  } catch (err) {
    console.error('GET event error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { eventId: string } }
) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      description,
      starts_at,
      ends_at,
      status,
      agent_id,
      mission_id,
      estimated_cost_usd,
    } = body;

    if (starts_at && ends_at && ends_at <= starts_at) {
      return NextResponse.json(
        { error: 'End time must be after start time' },
        { status: 400 }
      );
    }

    const { data: event, error } = await supabase
      .from('calendar_events')
      .update({
        title: title || undefined,
        description: description || undefined,
        starts_at: starts_at || undefined,
        ends_at: ends_at || undefined,
        status: status || undefined,
        agent_id: agent_id || undefined,
        mission_id: mission_id || undefined,
        estimated_cost_usd: estimated_cost_usd || undefined,
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.eventId)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ event });
  } catch (err) {
    console.error('PATCH event error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { eventId: string } }
) {
  try {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { error } = await supabase
      .from('calendar_events')
      .update({ status: 'cancelled', updated_at: new Date().toISOString() })
      .eq('id', params.eventId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE event error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
