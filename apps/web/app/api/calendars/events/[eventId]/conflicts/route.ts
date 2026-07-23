import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';
import { detectConflicts } from '@/lib/calendar-conflicts';
import type { CalendarEvent } from '@moguls/shared-types';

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

    // Fetch the event
    const { data: event, error: eventError } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', params.eventId)
      .single();

    if (eventError || !event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Fetch all events for conflict detection
    const { data: allEvents, error: eventsError } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('organization_id', event.organization_id)
      .neq('id', params.eventId);

    if (eventsError) {
      return NextResponse.json({ error: eventsError.message }, { status: 400 });
    }

    // Fetch participants for all events
    const { data: allParticipants } = await supabase
      .from('event_participants')
      .select('*')
      .in('event_id', allEvents?.map((e: CalendarEvent) => e.id) || []);

    // Build participant map
    const participantsMap = new Map();
    allParticipants?.forEach((p: any) => {
      if (!participantsMap.has(p.event_id)) {
        participantsMap.set(p.event_id, []);
      }
      participantsMap.get(p.event_id).push(p);
    });

    // Detect conflicts
    const conflicts = await detectConflicts(event, {
      events: allEvents || [],
      participants: participantsMap,
      resources: new Map(),
    });

    return NextResponse.json({ conflicts });
  } catch (err) {
    console.error('Detect conflicts error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
