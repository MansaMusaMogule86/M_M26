import { getSession, checkPermission, permissionMatrix } from './auth';
import { recordAuditEvent } from './audit';

/**
 * Authorization middleware for server actions and API routes.
 *
 * Usage in server actions:
 *   export async function myAction() {
 *     const auth = await authorize('create');
 *     // auth.user and auth.organization are now guaranteed non-null
 *   }
 *
 * Usage in API routes:
 *   export async function POST(req) {
 *     const auth = await authorize('execute', req);
 *     // Automatically records audit event on success
 *   }
 */

export class AuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthorizationError';
  }
}

export interface AuthorizedContext {
  userId: string;
  email: string;
  displayName: string;
  organizationId: string;
  organizationName: string;
  role: string;
}

/**
 * Verify authorization for an action.
 * Throws AuthorizationError if not permitted.
 * Optionally records audit event.
 */
export async function authorize(
  action: keyof (typeof permissionMatrix)['owner'],
  request?: Request,
  options?: {
    recordAudit?: boolean;
    resourceType?: string;
    resourceId?: string;
    description?: string;
  }
): Promise<AuthorizedContext> {
  const session = await getSession();

  if (!session.user) {
    throw new AuthorizationError('Authentication required');
  }

  if (!session.organization) {
    throw new AuthorizationError('No organization context');
  }

  if (!checkPermission(session.organization.role, action)) {
    throw new AuthorizationError(
      `Permission denied: ${action} requires one of [${Object.entries(permissionMatrix)
        .filter(([_, perms]) => perms[action])
        .map(([role]) => role)
        .join(', ')}]`
    );
  }

  const context: AuthorizedContext = {
    userId: session.user.id,
    email: session.user.email,
    displayName: session.user.displayName,
    organizationId: session.organization.id,
    organizationName: session.organization.name,
    role: session.organization.role,
  };

  // Record audit event if requested
  if (options?.recordAudit) {
    try {
      const auditEvent: Parameters<typeof recordAuditEvent>[0] = {
        eventType: getEventTypeForAction(action),
        severity: 'info',
        metadata: {
          authorized_by: context.role,
          request_ip: request?.headers.get('x-forwarded-for') || undefined,
        },
      };
      if (options.resourceType) auditEvent.resourceType = options.resourceType;
      if (options.resourceId) auditEvent.resourceId = options.resourceId;
      if (options.description) auditEvent.description = options.description;
      auditEvent.action = action;

      await recordAuditEvent(auditEvent);
    } catch (error) {
      console.error('[AuthMiddleware] Failed to record audit:', error);
      // Don't throw: audit failure should not block the operation
    }
  }

  return context;
}

/**
 * Verify authorization for resource access.
 * Throws if user doesn't have access to the organization.
 */
export async function authorizeOrganization(organizationId: string): Promise<AuthorizedContext> {
  const session = await getSession();

  if (!session.user) {
    throw new AuthorizationError('Authentication required');
  }

  if (!session.organization) {
    throw new AuthorizationError('No organization context');
  }

  if (session.organization.id !== organizationId) {
    throw new AuthorizationError('Access denied: organization mismatch');
  }

  return {
    userId: session.user.id,
    email: session.user.email,
    displayName: session.user.displayName,
    organizationId: session.organization.id,
    organizationName: session.organization.name,
    role: session.organization.role,
  };
}

type AuditEventType =
  | 'data_mutation'
  | 'data_deletion'
  | 'approval_approved'
  | 'mission_executed'
  | 'data_access';

/**
 * Map action to audit event type.
 */
function getEventTypeForAction(
  action: keyof (typeof permissionMatrix)['owner']
): AuditEventType {
  if (action === 'canCreate') return 'data_mutation';
  if (action === 'canUpdate') return 'data_mutation';
  if (action === 'canDelete') return 'data_deletion';
  if (action === 'canApprove') return 'approval_approved';
  if (action === 'canExecute') return 'mission_executed';
  return 'data_access';
}

/**
 * Example API route with authorization:
 *
 * export async function POST(request: Request) {
 *   try {
 *     const auth = await authorize('create', request);
 *     // auth.organizationId is guaranteed to match user's org
 *
 *     const body = await request.json();
 *     // Process request for auth.organizationId
 *
 *     return Response.json({ success: true });
 *   } catch (error) {
 *     if (error instanceof AuthorizationError) {
 *       return Response.json({ error: error.message }, { status: 403 });
 *     }
 *     return Response.json({ error: 'Internal error' }, { status: 500 });
 *   }
 * }
 */

/**
 * Example server action with authorization:
 *
 * 'use server'
 * export async function updateMission(missionId: string, updates: any) {
 *   try {
 *     const auth = await authorize('canUpdate');
 *     // Verify mission belongs to auth.organizationId
 *     // Update mission
 *   } catch (error) {
 *     if (error instanceof AuthorizationError) {
 *       throw new Error(error.message);
 *     }
 *     throw error;
 *   }
 * }
 */
