/**
 * Calendar conflict detection engine
 * Detects: participant overlap, agent overlap, mission overlap, budget conflicts, etc.
 */

import type {
  CalendarEvent,
  EventParticipant,
  CalendarConflict,
  EventResource,
} from '@moguls/shared-types';
import { eventsOverlap } from './calendar-dates';

export interface ConflictContext {
  events: CalendarEvent[];
  participants: Map<string, EventParticipant[]>;
  resources: Map<string, EventResource[]>;
  organizationBudget?: number;
  dailyBudgetLimit?: number;
  monthlyBudgetLimit?: number;
}

/**
 * Detect all conflicts for an event against existing events
 * Returns array of conflicts sorted by severity (blocking → warning → informational)
 */
export async function detectConflicts(
  event: CalendarEvent,
  context: ConflictContext
): Promise<CalendarConflict[]> {
  const conflicts: CalendarConflict[] = [];

  // Only check conflicts for non-draft events
  if (event.status === 'draft') {
    return conflicts;
  }

  // Check all conflict types
  const participantConflicts = checkParticipantOverlap(event, context);
  conflicts.push(...participantConflicts);

  const agentConflicts = checkAgentOverlap(event, context);
  conflicts.push(...agentConflicts);

  const missionConflicts = checkMissionOverlap(event, context);
  conflicts.push(...missionConflicts);

  const budgetConflicts = checkBudgetConflict(event, context);
  conflicts.push(...budgetConflicts);

  const approvalConflicts = checkApprovalDeadlineConflict(event, context);
  conflicts.push(...approvalConflicts);

  const capacityConflicts = checkExecutionCapacityConflict(event, context);
  conflicts.push(...capacityConflicts);

  // Sort by severity: blocking > warning > informational
  const severityOrder = { blocking: 0, warning: 1, informational: 2 };
  conflicts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);

  return conflicts;
}

/**
 * Check for participant time overlaps
 * Returns warning if same participant has concurrent events
 */
function checkParticipantOverlap(
  event: CalendarEvent,
  context: ConflictContext
): CalendarConflict[] {
  const conflicts: CalendarConflict[] = [];
  const eventParticipants = context.participants.get(event.id) || [];

  if (eventParticipants.length === 0) {
    return conflicts;
  }

  for (const participant of eventParticipants) {
    for (const otherEvent of context.events) {
      if (
        otherEvent.id === event.id ||
        otherEvent.status === 'cancelled' ||
        otherEvent.status === 'failed'
      ) {
        continue;
      }

      const otherEventParticipants = context.participants.get(otherEvent.id) || [];
      const isParticipantInOtherEvent = otherEventParticipants.some(
        (p) => p.user_id === participant.user_id
      );

      if (isParticipantInOtherEvent && eventsOverlap(event.starts_at, event.ends_at, otherEvent.starts_at, otherEvent.ends_at)) {
        conflicts.push({
          type: 'participant_overlap',
          severity: 'warning',
          event_id: event.id,
          conflicting_event_id: otherEvent.id,
          reason: `Participant ${participant.user_id} has concurrent events`,
          affected_resources: [participant.user_id],
        });
      }
    }
  }

  return conflicts;
}

/**
 * Check for agent assignment conflicts
 * Returns warning for 2 concurrent assignments, blocking for 3+
 */
function checkAgentOverlap(
  event: CalendarEvent,
  context: ConflictContext
): CalendarConflict[] {
  const conflicts: CalendarConflict[] = [];

  if (!event.agent_id) {
    return conflicts;
  }

  const concurrentAssignments: CalendarEvent[] = [];

  for (const otherEvent of context.events) {
    if (
      otherEvent.id === event.id ||
      otherEvent.agent_id !== event.agent_id ||
      otherEvent.status === 'cancelled' ||
      otherEvent.status === 'failed'
    ) {
      continue;
    }

    if (eventsOverlap(event.starts_at, event.ends_at, otherEvent.starts_at, otherEvent.ends_at)) {
      concurrentAssignments.push(otherEvent);
    }
  }

  if (concurrentAssignments.length >= 2) {
    conflicts.push({
      type: 'agent_overlap',
      severity: 'blocking',
      event_id: event.id,
      conflicting_event_id: concurrentAssignments[0].id,
      reason: `Agent ${event.agent_id} has ${concurrentAssignments.length} concurrent assignments`,
      affected_resources: [event.agent_id],
    });
  } else if (concurrentAssignments.length === 1) {
    conflicts.push({
      type: 'agent_overlap',
      severity: 'warning',
      event_id: event.id,
      conflicting_event_id: concurrentAssignments[0].id,
      reason: `Agent ${event.agent_id} has another concurrent assignment`,
      affected_resources: [event.agent_id],
    });
  }

  return conflicts;
}

/**
 * Check for mission scheduling conflicts
 * Same mission at different times is informational
 */
function checkMissionOverlap(
  event: CalendarEvent,
  context: ConflictContext
): CalendarConflict[] {
  const conflicts: CalendarConflict[] = [];

  if (!event.mission_id) {
    return conflicts;
  }

  for (const otherEvent of context.events) {
    if (
      otherEvent.id === event.id ||
      otherEvent.mission_id !== event.mission_id ||
      otherEvent.status === 'cancelled' ||
      otherEvent.status === 'failed'
    ) {
      continue;
    }

    if (eventsOverlap(event.starts_at, event.ends_at, otherEvent.starts_at, otherEvent.ends_at)) {
      conflicts.push({
        type: 'mission_overlap',
        severity: 'informational',
        event_id: event.id,
        conflicting_event_id: otherEvent.id,
        reason: `Mission ${event.mission_id} has another concurrent schedule`,
        affected_resources: [event.mission_id],
      });
    }
  }

  return conflicts;
}

/**
 * Check for budget conflicts
 * Warning if day total > daily limit, blocking if > monthly limit
 */
function checkBudgetConflict(
  event: CalendarEvent,
  context: ConflictContext
): CalendarConflict[] {
  const conflicts: CalendarConflict[] = [];
  const eventCost = event.estimated_cost_usd || 0;

  if (eventCost === 0) {
    return conflicts;
  }

  // Calculate daily total
  const dayStart = new Date(event.starts_at);
  dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(event.starts_at);
  dayEnd.setUTCHours(23, 59, 59, 999);

  let dailyTotal = eventCost;
  for (const otherEvent of context.events) {
    if (otherEvent.id === event.id) continue;
    if (otherEvent.starts_at >= dayStart && otherEvent.starts_at <= dayEnd) {
      dailyTotal += otherEvent.estimated_cost_usd || 0;
    }
  }

  if (context.dailyBudgetLimit && dailyTotal > context.dailyBudgetLimit) {
    conflicts.push({
      type: 'budget_conflict',
      severity: 'blocking',
      event_id: event.id,
      conflicting_event_id: '',
      reason: `Daily budget exceeded: $${dailyTotal.toFixed(2)} > $${context.dailyBudgetLimit.toFixed(2)}`,
      affected_resources: [],
    });
  }

  // Calculate monthly total
  const monthStart = new Date(event.starts_at);
  monthStart.setUTCDate(1);
  monthStart.setUTCHours(0, 0, 0, 0);
  const monthEnd = new Date(event.starts_at);
  monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1);
  monthEnd.setUTCDate(0);
  monthEnd.setUTCHours(23, 59, 59, 999);

  let monthlyTotal = eventCost;
  for (const otherEvent of context.events) {
    if (otherEvent.id === event.id) continue;
    if (otherEvent.starts_at >= monthStart && otherEvent.starts_at <= monthEnd) {
      monthlyTotal += otherEvent.estimated_cost_usd || 0;
    }
  }

  if (context.monthlyBudgetLimit && monthlyTotal > context.monthlyBudgetLimit) {
    conflicts.push({
      type: 'budget_conflict',
      severity: 'warning',
      event_id: event.id,
      conflicting_event_id: '',
      reason: `Monthly budget exceeded: $${monthlyTotal.toFixed(2)} > $${context.monthlyBudgetLimit.toFixed(2)}`,
      affected_resources: [],
    });
  }

  return conflicts;
}

/**
 * Check for approval deadline conflicts
 * Warning if mission scheduled < approval window
 */
function checkApprovalDeadlineConflict(
  event: CalendarEvent,
  context: ConflictContext
): CalendarConflict[] {
  const conflicts: CalendarConflict[] = [];

  if (!event.requires_approval || !event.approval_expires_at) {
    return conflicts;
  }

  // If execution is after approval expiration, warn
  if (event.starts_at >= event.approval_expires_at) {
    conflicts.push({
      type: 'approval_deadline',
      severity: 'warning',
      event_id: event.id,
      conflicting_event_id: '',
      reason: 'Execution scheduled after approval expiration. Consider extending approval window.',
      affected_resources: [],
    });
  }

  return conflicts;
}

/**
 * Check for execution capacity conflicts
 * Warning if organization has limited concurrent capacity
 */
function checkExecutionCapacityConflict(
  event: CalendarEvent,
  context: ConflictContext
): CalendarConflict[] {
  const conflicts: CalendarConflict[] = [];

  // Count concurrent executable events (scheduled or active)
  let concurrentCount = 0;
  for (const otherEvent of context.events) {
    if (
      otherEvent.id === event.id ||
      (otherEvent.status !== 'scheduled' && otherEvent.status !== 'active')
    ) {
      continue;
    }

    if (eventsOverlap(event.starts_at, event.ends_at, otherEvent.starts_at, otherEvent.ends_at)) {
      concurrentCount++;
    }
  }

  // If 5+ concurrent executions, warn
  if (concurrentCount >= 5) {
    conflicts.push({
      type: 'execution_capacity',
      severity: 'warning',
      event_id: event.id,
      conflicting_event_id: '',
      reason: `High concurrent execution load: ${concurrentCount} events scheduled simultaneously`,
      affected_resources: [],
    });
  }

  return conflicts;
}

/**
 * Resolve a conflict by rescheduling an event
 * Finds next available time slot that doesn't conflict
 * Returns suggested start/end times or null if no slot found
 */
export function suggestRescheduledTime(
  event: CalendarEvent,
  conflict: CalendarConflict,
  context: ConflictContext,
  minGapMinutes: number = 30
): { starts_at: Date; ends_at: Date } | null {
  const duration =
    (event.ends_at.getTime() - event.starts_at.getTime()) / (1000 * 60);

  // Try next 30 days
  let proposedStart = new Date(event.ends_at);
  proposedStart.setUTCMinutes(proposedStart.getUTCMinutes() + minGapMinutes);

  const maxDate = new Date(event.starts_at);
  maxDate.setUTCDate(maxDate.getUTCDate() + 30);

  while (proposedStart < maxDate) {
    const proposedEnd = new Date(proposedStart);
    proposedEnd.setUTCMinutes(proposedEnd.getUTCMinutes() + duration);

    // Check if this slot is free
    let hasCon flict = false;
    for (const otherEvent of context.events) {
      if (otherEvent.id === event.id || otherEvent.status === 'cancelled') continue;
      if (
        eventsOverlap(
          proposedStart,
          proposedEnd,
          otherEvent.starts_at,
          otherEvent.ends_at
        )
      ) {
        hasConflict = true;
        break;
      }
    }

    if (!hasConflict) {
      return {
        starts_at: proposedStart,
        ends_at: proposedEnd,
      };
    }

    // Try next day
    proposedStart.setUTCDate(proposedStart.getUTCDate() + 1);
    proposedStart.setUTCHours(0, 0, 0, 0);
  }

  return null;
}

/**
 * Check if a specific event can be executed
 * Returns { canExecute, blockers } where blockers are high-severity conflicts
 */
export function canEventExecute(
  event: CalendarEvent,
  conflicts: CalendarConflict[]
): { canExecute: boolean; blockers: CalendarConflict[] } {
  const blockers = conflicts.filter((c) => c.severity === 'blocking');

  return {
    canExecute: blockers.length === 0,
    blockers,
  };
}

/**
 * Get human-readable summary of conflicts
 */
export function summarizeConflicts(conflicts: CalendarConflict[]): string {
  if (conflicts.length === 0) {
    return 'No conflicts detected';
  }

  const blockingCount = conflicts.filter((c) => c.severity === 'blocking').length;
  const warningCount = conflicts.filter((c) => c.severity === 'warning').length;
  const infoCount = conflicts.filter((c) => c.severity === 'informational').length;

  const parts: string[] = [];
  if (blockingCount > 0) parts.push(`${blockingCount} blocking`);
  if (warningCount > 0) parts.push(`${warningCount} warnings`);
  if (infoCount > 0) parts.push(`${infoCount} informational`);

  return parts.join(', ');
}
