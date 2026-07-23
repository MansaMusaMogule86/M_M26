import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/tools
 * List all available tools for the authenticated user based on their role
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

    // Get user's organization and role
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('organization_id, role')
      .eq('user_id', user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: 'No organization found' }, { status: 404 });
    }

    // Fetch tools visible to this role
    const { data: tools, error } = await supabase
      .from('tools')
      .select('*')
      .eq('organization_id', profile.organization_id)
      .eq('is_active', true);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Filter tools based on role and permissions
    const visibleTools = tools.filter((tool) => {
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

      return userLevel <= toolLevel;
    });

    return NextResponse.json(visibleTools);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}
