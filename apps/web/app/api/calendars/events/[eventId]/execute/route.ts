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
    const { executed_by, mission_execution_id } = body;

    if (!executed_by) {
      return NextResponse.json(
        { error: 'executed_by is required' },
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

    // Check if approval is required and expired
    if (event.requires_approval && event.approval_expires_at) {
      const expiresAt = new Date(event.approval_expires_at);
      if (expiresAt < new Date()) {
        return NextResponse.json(
          { error: 'Approval window expired. Requires new approval.' },
          { status: 403 }
        );
      }
    }

    // Check if event is in the future
    if (new Date(event.starts_at) < new Date()) {
      return NextResponse.json(
        { error: 'Cannot execute event in the past' },
        { status: 400 }
      );
    }

    // Update event status
    const { data: updatedEvent, error: updateError } = await supabase
      .from('calendar_events')
      .update({
        status: 'active',
        updated_at: new Date().toISOString(),
      })
      .eq('id', params.eventId)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 });
    }

    // If mission_execution_id provided, link it
    if (mission_execution_id) {
      await supabase.from('event_execution_links').insert({
        event_id: params.eventId,
        mission_execution_id,
        created_at: new Date().toISOString(),
      });
    }

    // Log execution in audit trail
    await supabase.from('audit_logs').insert({
      organization_id: event.organization_id,
      table_name: 'calendar_events',
      record_id: params.eventId,
      action: 'update',
      changed_fields: { status: 'active' },
      user_id: executed_by,
      timestamp: new Date().toISOString(),
    });

    return NextResponse.json({ event: updatedEvent });
  } catch (err) {
    console.error('Execute event error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
