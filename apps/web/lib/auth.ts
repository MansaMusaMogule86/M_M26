import { createClient as createServerClient } from './supabase/server';

/**
 * Server-side auth context: resolves the authenticated user's identity and organization.
 * Never trust x-organization-id or x-user-id headers from the browser.
 * This is the authoritative source for session data.
 */

export interface SessionUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
}

export interface SessionContext {
  user: SessionUser | null;
  organization: {
    id: string;
    name: string;
    role: 'owner' | 'admin' | 'operator' | 'approver' | 'member' | 'viewer' | 'platform_owner';
  } | null;
}

export async function getSession(): Promise<SessionContext> {
  try {
    const client = await createServerClient();
    if (!client) return { user: null, organization: null };

    const {
      data: { user: authUser },
    } = await client.auth.getUser();

    if (!authUser) return { user: null, organization: null };

    // Get app_user record and active organization
    const { data: appUser, error: userError } = await client
      .from('app_users')
      .select('id, email, display_name, avatar_url')
      .eq('external_auth_id', authUser.id)
      .single();

    if (userError || !appUser) return { user: null, organization: null };

    // Get organization memberships, prefer most recently accessed
    const { data: memberships, error: membError } = await client
      .from('organization_members')
      .select('organization_id, role, organizations(id, name)')
      .eq('user_id', appUser.id)
      .eq('status', 'active')
      .order('updated_at', { ascending: false })
      .limit(1);

    if (membError || !memberships || memberships.length === 0) {
      return {
        user: {
          id: appUser.id,
          email: appUser.email,
          displayName: appUser.display_name,
          avatarUrl: appUser.avatar_url,
        },
        organization: null,
      };
    }

    const membership = memberships[0];
    if (!membership) return { user: null, organization: null };

    const orgData = membership.organizations;
    if (!orgData || Array.isArray(orgData) || typeof orgData !== 'object' || !('id' in orgData) || !('name' in orgData)) {
      return { user: null, organization: null };
    }

    const org = orgData as { id: string; name: string };

    return {
      user: {
        id: appUser.id,
        email: appUser.email,
        displayName: appUser.display_name,
        avatarUrl: appUser.avatar_url,
      },
      organization: {
        id: org.id,
        name: org.name,
        role: membership.role,
      },
    };
  } catch (error) {
    console.error('[Auth] Session resolution failed:', error);
    return { user: null, organization: null };
  }
}

/**
 * Middleware helper: verify user is authenticated.
 * Use in server actions and API routes that require authentication.
 */
export async function requireAuth() {
  const session = await getSession();
  if (!session.user) {
    throw new Error('Unauthorized: no authenticated user');
  }
  return session;
}

/**
 * Middleware helper: verify user has access to an organization.
 */
export async function requireOrganization(organizationId: string) {
  const session = await getSession();
  if (!session.user || !session.organization) {
    throw new Error('Unauthorized: no organization context');
  }
  if (session.organization.id !== organizationId) {
    throw new Error('Forbidden: organization mismatch');
  }
  return session;
}

type Permissions = {
  canRead: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canApprove: boolean;
  canExecute: boolean;
  canInvite: boolean;
};

type RolePermissions = {
  platform_owner: Permissions;
  owner: Permissions;
  admin: Permissions;
  operator: Permissions;
  approver: Permissions;
  member: Permissions;
  viewer: Permissions;
};

/**
 * Permission matrix: role → allowed actions.
 * Roles are checked server-side only.
 */
export const permissionMatrix: RolePermissions = {
  platform_owner: {
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    canApprove: true,
    canExecute: true,
    canInvite: true,
  },
  owner: {
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    canApprove: true,
    canExecute: true,
    canInvite: true,
  },
  admin: {
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: true,
    canApprove: true,
    canExecute: true,
    canInvite: true,
  },
  operator: {
    canRead: true,
    canCreate: true,
    canUpdate: true,
    canDelete: false,
    canApprove: false,
    canExecute: true,
    canInvite: false,
  },
  approver: {
    canRead: true,
    canCreate: false,
    canUpdate: false,
    canDelete: false,
    canApprove: true,
    canExecute: false,
    canInvite: false,
  },
  member: {
    canRead: true,
    canCreate: true,
    canUpdate: false,
    canDelete: false,
    canApprove: false,
    canExecute: false,
    canInvite: false,
  },
  viewer: {
    canRead: true,
    canCreate: false,
    canUpdate: false,
    canDelete: false,
    canApprove: false,
    canExecute: false,
    canInvite: false,
  },
};

export function checkPermission(
  role: string | undefined,
  action: keyof Permissions,
): boolean {
  if (!role) return false;
  const perms = permissionMatrix[role as keyof RolePermissions];
  if (!perms) return false;
  return perms[action] ?? false;
}
