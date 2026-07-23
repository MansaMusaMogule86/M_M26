import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import type { CreateCalendarEventRequest } from '@moguls/shared-types';

/**
 * GET /api/calendars/events
 * List events for organization (with date range filter)
 */
export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet) => {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 });
    }

    const { searchParams } = new URL(request.url);
    const calendarId = searchParams.get('calendar_id');
    const startsAfter = searchParams.get('starts_after');
    const endsBefore = searchParams.get('ends_before');
    const status = searchParams.get('status');

    let query = supabase
      .from('calendar_events')
      .select('*')
      .eq('organization_id', profile.organization_id);

    if (calendarId) {
      query = query.eq('calendar_id', calendarId);
    }

    if (startsAfter) {
      query = query.gte('starts_at', startsAfter);
    }

    if (endsBefore) {
      query = query.lte('ends_at', endsBefore);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data: events, error } = await query
      .order('starts_at', { ascending: true })
      .limit(200);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ events: events || [] });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/calendars/events
 * Create a new calendar event
 */
export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => cookieStore.getAll(),
          setAll: (cookiesToSet) => {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          },
        },
      }
    );

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('organization_id')
      .eq('user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 });
    }

    const body = await request.json() as CreateCalendarEventRequest;

    if (!body.calendar_id || !body.title || !body.event_type || !body.starts_at || !body.ends_at) {
      return NextResponse.json(
        { error: 'Missing required fields: calendar_id, title, event_type, starts_at, ends_at' },
        { status: 400 }
      );
    }

    const startsAt = new Date(body.starts_at);
    const endsAt = new Date(body.ends_at);

    if (endsAt <= startsAt) {
      return NextResponse.json(
        { error: 'Event end time must be after start time' },
        { status: 400 }
      );
    }

    // Verify calendar exists and belongs to organization
    const { data: calendar, error: calError } = await supabase
      .from('calendars')
      .select('id')
      .eq('id', body.calendar_id)
      .eq('organization_id', profile.organization_id)
      .single();

    if (calError || !calendar) {
      return NextResponse.json({ error: 'Calendar not found' }, { status: 404 });
    }

    // Create event
    const { data: event, error } = await supabase
      .from('calendar_events')
      .insert({
        organization_id: profile.organization_id,
        calendar_id: body.calendar_id,
        created_by: user.id,
        title: body.title,
        description: body.description,
        event_type: body.event_type,
        starts_at: startsAt.toISOString(),
        ends_at: endsAt.toISOString(),
        all_day: body.all_day || false,
        timezone_display: body.timezone_display || 'Asia/Dubai',
        status: 'draft',
        priority: body.priority || 'normal',
        mission_id: body.mission_id,
        workflow_id: body.workflow_id,
        agent_id: body.agent_id,
        requires_approval: body.requires_approval || false,
        execution_budget_usd: body.execution_budget_usd,
        estimated_cost_usd: body.execution_budget_usd,
        organizer_id: body.organizer_id || user.id,
        source: 'manual',
        metadata: body.metadata || {},
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Add participants if provided
    if (body.participants && body.participants.length > 0) {
      const participants = body.participants.map((userId: string) => ({
        organization_id: profile.organization_id,
        event_id: event.id,
        user_id: userId,
        is_organizer: userId === user.id,
        is_required: true,
        response_status: 'no_response',
      }));

      await supabase
        .from('event_participants')
        .insert(participants);
    }

    return NextResponse.json({ event }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
