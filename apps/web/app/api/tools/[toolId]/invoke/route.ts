import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import type { ToolInvocation } from '@moguls/shared-types';

/**
 * POST /api/tools/[toolId]/invoke
 * Invoke a tool with authorization and cost checking
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ toolId: string }> }
) {
  try {
    const { toolId } = await params;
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
      .select('organization_id, role')
      .eq('user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 });
    }

    const body = await request.json() as { input: Record<string, unknown>; sessionId?: string };

    // Fetch tool definition
    const { data: tool, error: toolError } = await supabase
      .from('tools')
      .select('*')
      .eq('id', toolId)
      .eq('organization_id', profile.organization_id)
      .eq('is_active', true)
      .single();

    if (toolError || !tool) {
      return NextResponse.json({ error: 'Tool not found' }, { status: 404 });
    }

    // Check permissions
    const roleHierarchy: Record<string, number> = {
      platform_owner: 0,
      owner: 1,
      admin: 2,
      operator: 3,
      approver: 4,
      member: 5,
      viewer: 6,
    };

    const userLevel = roleHierarchy[profile.role] ?? 99;
    const toolLevel = roleHierarchy[tool.permission_level] ?? 0;

    if (userLevel > toolLevel) {
      return NextResponse.json(
        { error: 'Insufficient permissions to invoke this tool' },
        { status: 403 }
      );
    }

    // Check if approval is required and pending
    if (tool.approval_required) {
      const { data: activeApprovals } = await supabase
        .from('approvals')
        .select('id')
        .eq('tool_id', toolId)
        .eq('user_id', user.id)
        .eq('status', 'pending')
        .limit(1);

      if ((activeApprovals?.length ?? 0) > 0) {
        return NextResponse.json(
          { error: 'Approval pending for this tool', requires_approval: true },
          { status: 402 }
        );
      }
    }

    // Record tool invocation
    const invocationId = `invocation-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const invocation: ToolInvocation = {
      id: invocationId,
      session_id: body.sessionId ?? 'adhoc',
      organization_id: profile.organization_id,
      user_id: user.id,
      tool_id: toolId,
      status: 'running',
      input: body.input,
      cost_usd: tool.cost_per_call_usd,
      invoked_at: new Date(),
      created_at: new Date(),
    };

    const { error: insertError } = await supabase
      .from('tool_invocations')
      .insert(invocation);

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // TODO: Actually invoke the tool (this is where we'd call the actual tool implementation)
    // For now, return a mock success response
    const mockOutput = {
      status: 'success',
      result: `Tool ${toolId} executed successfully`,
      executedAt: new Date(),
    };

    // Update invocation status
    await supabase
      .from('tool_invocations')
      .update({
        status: 'success',
        output: mockOutput,
        completed_at: new Date(),
      })
      .eq('id', invocationId);

    return NextResponse.json({
      invocation_id: invocationId,
      ...mockOutput,
      cost_usd: tool.cost_per_call_usd,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
