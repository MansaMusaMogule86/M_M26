'use server';

import { createClient as createServerClient } from './supabase/server';
import { getSession } from './auth';

export interface AuditEventInput {
  eventType:
    | 'auth_login'
    | 'auth_logout'
    | 'org_created'
    | 'org_updated'
    | 'org_member_invited'
    | 'org_member_joined'
    | 'org_member_updated'
    | 'org_member_removed'
    | 'mission_created'
    | 'mission_updated'
    | 'mission_approved'
    | 'mission_executed'
    | 'mission_completed'
    | 'mission_failed'
    | 'approval_requested'
    | 'approval_approved'
    | 'approval_rejected'
    | 'artifact_created'
    | 'artifact_accessed'
    | 'artifact_verified'
    | 'agent_tool_invoked'
    | 'agent_permission_denied'
    | 'data_access'
    | 'data_mutation'
    | 'data_deletion'
    | 'cost_incurred'
    | 'cost_limit_exceeded'
    | 'security_event'
    | 'security_violation';
  resourceType?: string;
  resourceId?: string;
  action?: string;
  description?: string;
  severity?: 'debug' | 'info' | 'warning' | 'error' | 'critical';
  metadata?: Record<string, unknown>;
}

/**
 * Record an audit event to the database.
 * Service-role permissions enforce that only authorized channels can record events.
 * Secrets must not be included in any field.
 */
export async function recordAuditEvent(input: AuditEventInput): Promise<string | null> {
  try {
    const session = await getSession();
    if (!session.user || !session.organization) {
      console.warn('[Audit] Cannot record event without authenticated session');
      return null;
    }

    const client = await createServerClient();
    if (!client) {
      console.error('[Audit] Supabase client unavailable');
      return null;
    }

    // Use the app.record_audit_event function via service role
    // Note: This should be called via a service role call, not direct RLS
    // For now, we'll insert directly and rely on RLS and app.current_user_id()
    const { data, error } = await client
      .from('audit_events')
      .insert({
        organization_id: session.organization.id,
        user_id: session.user.id,
        event_type: input.eventType,
        resource_type: input.resourceType,
        resource_id: input.resourceId,
        action: input.action,
        description: input.description,
        severity: input.severity || 'info',
        metadata: input.metadata || {},
      })
      .select('id')
      .single();

    if (error) {
      console.error('[Audit] Failed to record event:', error);
      return null;
    }

    return data?.id || null;
  } catch (error) {
    console.error('[Audit] Unexpected error:', error);
    return null;
  }
}

/**
 * Retrieve audit events for the current organization.
 * Used for audit trail display and compliance.
 */
export async function getAuditEvents(
  filters?: {
    eventType?: string;
    resourceType?: string;
    severity?: string;
    limit?: number;
  }
): Promise<any[] | null> {
  try {
    const session = await getSession();
    if (!session.user || !session.organization) {
      return null;
    }

    const client = await createServerClient();
    if (!client) {
      return null;
    }

    let query = client
      .from('audit_events')
      .select('*')
      .eq('organization_id', session.organization.id)
      .order('created_at', { ascending: false });

    if (filters?.eventType) {
      query = query.eq('event_type', filters.eventType);
    }
    if (filters?.resourceType) {
      query = query.eq('resource_type', filters.resourceType);
    }
    if (filters?.severity) {
      query = query.eq('severity', filters.severity);
    }

    const limit = filters?.limit || 100;
    query = query.limit(limit);

    const { data, error } = await query;

    if (error) {
      console.error('[Audit] Failed to fetch events:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('[Audit] Unexpected error:', error);
    return null;
  }
}
