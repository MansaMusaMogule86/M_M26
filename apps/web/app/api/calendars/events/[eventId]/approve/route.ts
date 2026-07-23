import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
);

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
    const { approved_by, notes } = body;

    if (!approved_by) {
      return NextResponse.json(
        { error: 'approved_by is required' },
        { status: 400 }
      );
    }

    // Get current event
    const { data: event, error: fetchError } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('id', params.eventId)
      .single();

    if (fetchError || !event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    if (!event.requires_approval) {
      return NextResponse.json(
        { error: 'Event does not require approval' },
        { status: 400 }
      );
    }

    // Update event with approval
    const { data: updatedEvent, error: updateError } = await supabase
      .from('calendar_events')
      .update({
        status: 'scheduled',
        approval_expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.eventId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    // Log approval in audit trail
    await supabase.from('audit_logs').insert({
      organization_id: event.organization_id,
      table_name: 'calendar_events',
      record_id: params.eventId,
      action: 'update',
      changed_fields: { status: 'scheduled', requires_approval: false },
      user_id: approved_by,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ event: updatedEvent });
  } catch (err) {
    console.error('Approve event error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
