import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/missions/[missionId]/execution/[executionId]
 * Get mission execution status and progress
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ missionId: string; executionId: string }> }
) {
  try {
    const { missionId, executionId } = await params;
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

    // Fetch execution with authorization check
    const { data: execution, error: execError } = await supabase
      .from('mission_executions')
      .select('*')
      .eq('id', executionId)
      .eq('mission_id', missionId)
      .eq('organization_id', profile.organization_id)
      .single();

    if (execError || !execution) {
      return NextResponse.json({ error: 'Execution not found' }, { status: 404 });
    }

    // Fetch task executions for this mission
    const { data: taskExecutions } = await supabase
      .from('task_executions')
      .select('*')
      .eq('mission_execution_id', executionId);

    // Calculate progress
    const totalTasks = taskExecutions?.length ?? 0;
    const completedTasks = taskExecutions?.filter((t) => t.status === 'success').length ?? 0;
    const failedTasks = taskExecutions?.filter((t) => t.status === 'failed').length ?? 0;
    const skippedTasks = taskExecutions?.filter((t) => t.status === 'skipped').length ?? 0;

    const progress = {
      mission_execution_id: executionId,
      total_tasks: totalTasks,
      completed_tasks: completedTasks,
      failed_tasks: failedTasks,
      skipped_tasks: skippedTasks,
      pending_approval_count: 0,
      current_stage: execution.status,
      estimated_completion_seconds: 0,
      overall_progress_percent: totalTasks > 0 ? Math.round(((completedTasks + failedTasks + skippedTasks) / totalTasks) * 100) : 0,
      last_updated: new Date(),
    };

    return NextResponse.json({
      execution,
      progress,
      task_executions: taskExecutions,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
