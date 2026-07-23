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

    const organizationId = request.nextUrl.searchParams.get('organization_id');
    if (!organizationId) {
      return NextResponse.json(
        { error: 'organization_id is required' },
        { status: 400 }
      );
    }

    const { data: connections, error } = await supabase
      .from('calendar_connections')
      .select('*')
      .eq('organization_id', organizationId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ connections });
  } catch (err) {
    console.error('GET integrations error:', err);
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
    const {
      organization_id,
      calendar_id,
      provider,
      external_calendar_id,
      credential_ref,
      sync_direction,
    } = body;

    if (
      !organization_id ||
      !calendar_id ||
      !provider ||
      !external_calendar_id
    ) {
      return NextResponse.json(
        {
          error:
            'organization_id, calendar_id, provider, and external_calendar_id are required',
        },
        { status: 400 }
      );
    }

    const { data: connection, error } = await supabase
      .from('calendar_connections')
      .insert({
        organization_id,
        calendar_id,
        provider,
        external_calendar_id,
        credential_ref: credential_ref || null,
        sync_direction: sync_direction || 'import',
        is_active: true,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ connection });
  } catch (err) {
    console.error('POST integration error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
