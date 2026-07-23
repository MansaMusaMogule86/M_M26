/**
 * Calendar Command Center types
 * Defines calendars, events, participants, recurrence, reminders, and integrations
 */

// Event types
export type CalendarEventType =
  | 'mission_execution'
  | 'mission_deadline'
  | 'workflow_execution'
  | 'approval_deadline'
  | 'founder_review'
  | 'agent_assignment'
  | 'team_meeting'
  | 'client_meeting'
  | 'reminder'
  | 'external_calendar_event'
  | 'system_maintenance'
  | 'integration_renewal'
  | 'cost_review'
  | 'custom_organization_event';

export type CalendarEventStatus = 'draft' | 'scheduled' | 'active' | 'completed' | 'cancelled' | 'failed' | 'blocked';
export type CalendarEventPriority = 'critical' | 'high' | 'normal' | 'low';
export type CalendarEventSource = 'manual' | 'mission_scheduler' | 'workflow_scheduler' | 'external_calendar' | 'system';
export type CalendarVisibility = 'private' | 'organization' | 'public';
export type ParticipantResponseStatus = 'pending' | 'accepted' | 'declined' | 'tentative' | 'no_response';
export type EventResourceType = 'agent' | 'tool' | 'budget' | 'dependency';
export type RecurrenceFrequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'CUSTOM';
export type ReminderDeliveryChannel = 'in_app' | 'email' | 'sms' | 'whatsapp';
export type ReminderStatus = 'pending' | 'sent' | 'failed' | 'cancelled';
export type DependencyCondition = 'success' | 'failure' | 'always';
export type ExecutionStatus = 'pending' | 'running' | 'success' | 'failed' | 'cancelled';
export type ExternalProvider = 'google' | 'microsoft' | 'outlook' | 'ical';
export type SyncDirection = 'read_only' | 'write_only' | 'bidirectional';
export type ConnectionStatus = 'connected' | 'disconnected' | 'error' | 'token_expired';
export type CalendarViewType = 'month' | 'week' | 'day' | 'agenda' | 'command';

// Calendar definition
export interface Calendar {
  id: string;
  organization_id: string;
  created_by: string;
  name: string;
  description?: string;
  color: string; // hex color, default gold #d6ad55
  is_primary: boolean;
  timezone: string; // IANA timezone, default 'Asia/Dubai'
  visibility: CalendarVisibility;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

// Calendar event
export interface CalendarEvent {
  id: string;
  organization_id: string;
  calendar_id: string;
  created_by: string;
  updated_by?: string;

  // Core fields
  title: string;
  description?: string;
  event_type: CalendarEventType;

  // Datetime (stored UTC, displayed in user timezone)
  starts_at: Date;
  ends_at: Date;
  all_day: boolean;
  timezone_display: string;

  // Status
  status: CalendarEventStatus;
  priority: CalendarEventPriority;

  // Resource links
  mission_id?: string;
  mission_execution_id?: string;
  task_execution_id?: string;
  approval_request_id?: string;
  agent_id?: string;
  workflow_id?: string;

  // Execution policy
  requires_approval: boolean;
  approval_expires_at?: Date;
  execution_budget_usd?: number;
  estimated_cost_usd?: number;
  actual_cost_usd?: number;

  // Ownership
  organizer_id?: string;

  // Recurrence
  recurrence_rule_id?: string;
  is_recurring: boolean;
  recurring_parent_id?: string;
  recurrence_exception_date?: Date;

  // Source
  source: CalendarEventSource;
  external_event_id?: string; // Google Calendar ID, etc.
  external_provider?: ExternalProvider;

  // Metadata
  metadata?: Record<string, unknown>;

  created_at: Date;
  updated_at: Date;
}

// Event participant
export interface EventParticipant {
  id: string;
  organization_id: string;
  event_id: string;
  user_id: string;

  response_status: ParticipantResponseStatus;
  response_at?: Date;

  is_organizer: boolean;
  is_required: boolean;

  created_at: Date;
  updated_at: Date;
}

// Event resource (agent, tool, budget)
export interface EventResource {
  id: string;
  organization_id: string;
  event_id: string;

  resource_type: EventResourceType;
  resource_id?: string;
  resource_name: string;

  allocated_budget_usd?: number;
  is_required: boolean;

  created_at: Date;
}

// Recurrence rule (RFC 5545 RRULE)
export interface EventRecurrenceRule {
  id: string;
  organization_id: string;

  freq: RecurrenceFrequency;
  interval: number;

  byday?: string; // 'MO,WE,FR'
  bymonthday?: string; // '15' or '1,15'
  bymonth?: string; // '1,3,5'

  dtstart: Date;
  until?: Date;
  count?: number;

  metadata?: Record<string, unknown>;

  created_at: Date;
  updated_at: Date;
}

// Event reminder
export interface EventReminder {
  id: string;
  organization_id: string;
  event_id: string;
  user_id: string;

  minutes_before: number;

  notify_in_app: boolean;
  notify_email: boolean;
  notify_sms: boolean;
  notify_whatsapp: boolean;

  status: ReminderStatus;
  scheduled_for?: Date;
  sent_at?: Date;
  failed_reason?: string;

  delivery_key?: string; // idempotency key

  created_at: Date;
  updated_at: Date;
}

// Event dependency
export interface EventDependency {
  id: string;
  organization_id: string;
  event_id: string;
  dependent_event_id: string;
  condition: DependencyCondition;
  created_at: Date;
}

// Event execution link
export interface EventExecutionLink {
  id: string;
  organization_id: string;
  event_id: string;

  execution_type: 'mission_execution' | 'task_execution' | 'workflow_execution' | 'agent_execution';
  execution_id: string;

  started_at?: Date;
  completed_at?: Date;
  status: ExecutionStatus;

  output?: Record<string, unknown>;
  error?: string;

  created_at: Date;
  updated_at: Date;
}

// External calendar connection
export interface CalendarConnection {
  id: string;
  organization_id: string;
  created_by: string;

  provider: ExternalProvider;
  provider_account_email: string;
  provider_calendar_id: string;

  status: ConnectionStatus;
  error_message?: string;

  sync_enabled: boolean;
  sync_direction: SyncDirection;
  last_sync_at?: Date;
  next_sync_at?: Date;

  credential_ref?: string; // reference only, never token
  expires_at?: Date;

  created_at: Date;
  updated_at: Date;
}

// Calendar sync state
export interface CalendarSyncState {
  id: string;
  organization_id: string;
  connection_id: string;

  sync_token?: string;
  last_full_sync_at?: Date;
  last_incremental_sync_at?: Date;

  created_at: Date;
  updated_at: Date;
}

// User preferences
export interface UserPreferences {
  id: string;
  user_id: string;

  timezone: string; // default 'Asia/Dubai'
  calendar_view: CalendarViewType; // default 'command'
  week_starts_on: 'monday' | 'sunday';
  show_weekends: boolean;
  hour_format: '12h' | '24h';

  show_all_day_events: boolean;
  show_past_events: boolean;
  default_event_duration_minutes: number;

  created_at: Date;
  updated_at: Date;
}

// Event creation request
export interface CreateCalendarEventRequest {
  calendar_id: string;
  title: string;
  description?: string;
  event_type: CalendarEventType;
  starts_at: Date;
  ends_at: Date;
  all_day?: boolean;
  timezone_display?: string;
  priority?: CalendarEventPriority;
  requires_approval?: boolean;
  execution_budget_usd?: number;
  organizer_id?: string;
  participants?: string[]; // user IDs
  agent_id?: string;
  mission_id?: string;
  workflow_id?: string;
  recurrence_rule?: Partial<EventRecurrenceRule>;
  metadata?: Record<string, unknown>;
}

// Event update request
export interface UpdateCalendarEventRequest {
  title?: string;
  description?: string;
  starts_at?: Date;
  ends_at?: Date;
  all_day?: boolean;
  status?: CalendarEventStatus;
  priority?: CalendarEventPriority;
  requires_approval?: boolean;
  execution_budget_usd?: number;
  metadata?: Record<string, unknown>;
}

// Conflict detection result
export interface CalendarConflict {
  type: 'participant_overlap' | 'agent_overlap' | 'mission_overlap' | 'resource_overlap' | 'approval_deadline' | 'execution_capacity' | 'maintenance_window' | 'budget_conflict' | 'dependency_conflict';
  severity: 'informational' | 'warning' | 'blocking';
  event_id: string;
  conflicting_event_id: string;
  reason: string;
  affected_resources: string[]; // resource IDs or names
}

// Calendar query result
export interface CalendarQueryResult {
  events: CalendarEvent[];
  participants?: EventParticipant[];
  reminders?: EventReminder[];
  conflicts?: CalendarConflict[];
  total_scheduled_cost?: number;
}

// Event composer state
export interface EventComposerState {
  title: string;
  description: string;
  event_type: CalendarEventType;
  starts_at: Date;
  ends_at: Date;
  all_day: boolean;
  timezone_display: string;
  priority: CalendarEventPriority;
  requires_approval: boolean;
  execution_budget_usd?: number;
  organizer_id?: string;
  participants: string[];
  agent_id?: string;
  mission_id?: string;
  workflow_id?: string;
  recurrence_freq?: RecurrenceFrequency;
  recurrence_interval?: number;
  recurrence_until?: Date;
  errors?: Record<string, string>;
}
