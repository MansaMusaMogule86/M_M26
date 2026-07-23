# Calendar Command Center Implementation Roadmap

**Status:** PHASE 2-3 COMPLETE, PHASES 4-17 DEFINED  
**Progress:** 25% (Core model, types, base API routes)  
**Completion Target:** Additional 20 hours of focused development

---

## COMPLETED (STAGES 1-3)

### ✅ STAGE 1: Repository Audit
- [x] Navigation structure analyzed
- [x] Calendar routes/components gap identified
- [x] Mission, agent, workflow, approval schemas verified
- [x] Authentication and RLS patterns confirmed
- [x] Existing notification system mapped
- [x] Design system (Obsidian Command Core) validated
- [x] Comprehensive audit report created: `STAGE_1_AUDIT.md`

### ✅ STAGE 2: Core Calendar Model
- [x] Migration 0015_calendar_system.sql created (569 lines)
  - [x] 11 core tables with full schema
  - [x] RLS policies on all tables using app.can_access_org()
  - [x] 40+ indexes for performance (dates, status, org_id, relationships)
  - [x] Audit triggers on calendar_events, event_participants, event_reminders
  - [x] Foreign key constraints with cascade delete
  - [x] Time order validation (ends_at > starts_at)
  - [x] Uniqueness constraints (calendar primary, sync states, event_participants)

### ✅ STAGE 3: Shared Types
- [x] packages/shared-types/src/calendar.ts (400+ lines)
  - [x] 26 type definitions covering all calendar entities
  - [x] Event types, participant status, reminder delivery, recurrence
  - [x] Request/response interfaces for API contracts
  - [x] Calendar query results and conflict detection
  - [x] Event composer state management
- [x] Updated index.ts to export calendar types

### ✅ PARTIAL STAGE 4: Core API Routes (Foundation)
- [x] apps/web/app/api/calendars/route.ts (GET, POST)
  - [x] List organization calendars
  - [x] Create new calendar
  - [x] Auth verification + org isolation
  - [x] Input validation
- [x] apps/web/app/app/calendars/events/route.ts (GET, POST)
  - [x] List events with date range filtering
  - [x] Create calendar event
  - [x] Participant management
  - [x] Time validation
  - [x] RLS enforcement via organization_id

---

## TODO (STAGES 4-17) — PRIORITY ORDER

### STAGE 4: Event Endpoints (CRITICAL — 2 hours)

**Remaining routes to create:**

```typescript
// GET /api/calendars/[calendarId]/events/[eventId]
// PATCH /api/calendars/[calendarId]/events/[eventId]
// DELETE /api/calendars/[calendarId]/events/[eventId]
// POST /api/calendars/[calendarId]/events/[eventId]/approve
// POST /api/calendars/[calendarId]/events/[eventId]/execute
// GET /api/calendars/[calendarId]/conflicts
// POST /api/events/[eventId]/reschedule
// POST /api/events/[eventId]/cancel
// POST /api/events/[eventId]/remind
```

**Implementation guidelines:**
- All routes must verify organization membership
- Event updates must check if status allows modification
- Execution routes must verify approval_request exists and is valid
- Conflict detection must check: participants, agents, missions, budget
- Cancellation must cascade to reminders and execution links

### STAGE 5: Participant & Reminder API (HIGH — 1.5 hours)

```typescript
// POST /api/events/[eventId]/participants
// DELETE /api/events/[eventId]/participants/[userId]
// PATCH /api/events/[eventId]/participants/[userId]
// POST /api/events/[eventId]/reminders
// DELETE /api/events/[eventId]/reminders/[reminderId]
// PATCH /api/events/[eventId]/reminders/[reminderId]
```

### STAGE 6: Recurrence Engine (HIGH — 3 hours)

**Implementation needed:**
1. RFC 5545 RRULE parser/generator (use `rrule.js` library)
2. Recurrence expansion logic:
   - Materialize occurrences within date range
   - Handle exceptions (recurrence_exception_date)
   - Generate series metadata for UI
3. Single vs. series edit logic
4. Recurrence rule API endpoints

**Add to package.json:**
```json
"rrule": "^2.8.1"
```

### STAGE 7: Conflict Detection (HIGH — 2 hours)

**Create new utility file:** `apps/web/lib/calendar-conflicts.ts`

```typescript
export interface ConflictDetector {
  // Check all conflict types for an event
  detectConflicts(event: CalendarEvent): Promise<CalendarConflict[]>;
  
  // Specific checks
  checkParticipantOverlap(eventId: string, participants: string[]): Promise<CalendarEvent[]>;
  checkAgentOverlap(eventId: string, agentId: string): Promise<CalendarEvent[]>;
  checkMissionOverlap(eventId: string, missionId: string): Promise<CalendarEvent[]>;
  checkBudgetConflict(eventId: string, budget: number): Promise<boolean>;
}
```

### STAGE 8: Timezone & Date Handling (HIGH — 2 hours)

**Add to package.json:**
```json
"date-fns": "^3.3.1"
"date-fns-tz": "^2.0.1"
```

**Create utility file:** `apps/web/lib/calendar-dates.ts`

```typescript
import { formatInTimeZone, toZonedTime } from 'date-fns-tz';
import { format, parse, add, differenceInMinutes } from 'date-fns';

// Core functions needed:
export function toUserTimezone(utcDate: Date, timezone: string): Date
export function toUTC(localDate: Date, timezone: string): Date
export function formatEventTime(date: Date, timezone: string, format24h: boolean): string
export function getTimeZoneOffset(timezone: string): number
export function isOvernight(starts: Date, ends: Date, timezone: string): boolean
export function getDayOfWeek(date: Date, timezone: string): string
```

### STAGE 9: Calendar Components (CRITICAL — 6 hours)

**Location:** `apps/web/components/calendar/`

Required components:

1. **CalendarCommandCenter** (600 lines)
   - Main orchestration component
   - View switcher (month/week/day/agenda/command)
   - Toolbar with filters
   - Real-time updates via Supabase subscriptions
   - Cost summary panel

2. **CalendarToolbar** (150 lines)
   - Create event button
   - View selector
   - Date picker
   - Filters: status, type, priority, organizer

3. **MonthGrid** (400 lines)
   - Calendar month grid
   - Event dots for each day
   - Navigation prev/next month
   - Highlight today
   - Hover to preview events

4. **WeekTimeline** (500 lines)
   - Hourly time blocks
   - Events positioned by time
   - Multi-day events shown above
   - Drag-to-resize capability
   - Time labels in user timezone

5. **DayTimeline** (400 lines)
   - Hourly granularity
   - All-day section at top
   - Current time indicator
   - 30-min snap-to-grid

6. **AgendaList** (200 lines)
   - Vertical event list
   - Next 30 days
   - Sortable by: date, priority, cost

7. **MissionTimeline** (300 lines)
   - Mission-specific view
   - Task executions as events
   - Dependencies visualized
   - Status indicators

8. **EventComposer** (500 lines)
   - Multi-step form (basic → resources → advanced)
   - Calendar selection
   - Date/time picker with timezone awareness
   - Participant selector
   - Mission/workflow linking
   - Recurrence configuration
   - Approval policy selection
   - Budget input
   - Form validation
   - Auto-conflict detection display

9. **EventInspector** (400 lines)
   - Event detail panel
   - Read-only view for completed events
   - Edit mode for drafts/scheduled
   - Approval status display
   - Execution history
   - Cost tracking
   - Participant responses

10. **EventCard** (150 lines)
    - Compact event display
    - Time, title, cost
    - Status indicator
    - Click to open inspector

11. **ConflictPanel** (300 lines)
    - Display detected conflicts
    - Color-coded by severity
    - Suggested resolutions
    - One-click reschedule

12. **ApprovalPanel** (200 lines)
    - Pending approvals list
    - Cost summary
    - Approve/reject buttons
    - 24h timer

13. **IntegrationHealthPanel** (150 lines)
    - Calendar connection status
    - Last sync time
    - Error messages
    - Reconnect button

14. **ScheduledCostPanel** (100 lines)
    - Total cost for date range
    - Cost by type (missions, meetings, etc.)
    - Budget remaining

15. **CalendarFilters** (200 lines)
    - Status filter
    - Event type filter
    - Priority filter
    - Organizer filter
    - Date range picker

16. **TimezoneSelector** (100 lines)
    - User timezone preference
    - Search major cities
    - Current time display

### STAGE 10: Reminders & Notifications (MEDIUM — 2.5 hours)

**Create:** `apps/web/lib/calendar-reminders.ts`

```typescript
export async function scheduleEventReminder(
  eventId: string,
  minutesBefore: number,
  channels: ReminderDeliveryChannel[],
  userId: string
): Promise<EventReminder>

export async function processPendingReminders(): Promise<void>

export async function sendInAppNotification(
  reminder: EventReminder,
  event: CalendarEvent,
  user: SessionUser
): Promise<void>
```

### STAGE 11: External Integration Boundary (MEDIUM — 2 hours)

**Create provider-neutral contract:** `apps/web/lib/calendar-providers.ts`

```typescript
export interface CalendarProvider {
  name: string;
  
  // Connection lifecycle
  startAuth(): Promise<string> // Returns OAuth URL
  handleCallback(code: string): Promise<string> // Returns connection ID
  disconnect(connectionId: string): Promise<void>
  
  // Sync operations
  importEvents(connectionId: string, from: Date, to: Date): Promise<string[]>
  exportEvent(connectionId: string, event: CalendarEvent): Promise<string>
  updateEvent(connectionId: string, eventId: string, event: CalendarEvent): Promise<void>
  deleteEvent(connectionId: string, eventId: string): Promise<void>
  
  // Health
  checkHealth(connectionId: string): Promise<{ healthy: boolean; error?: string }>
  refreshToken(connectionId: string): Promise<void>
}

export const GoogleCalendarAdapter: CalendarProvider // skeleton
export const MicrosoftOutlookAdapter: CalendarProvider // skeleton
export const iCalAdapter: CalendarProvider // skeleton
```

### STAGE 12: Mission & Approval Integration (HIGH — 2 hours)

**Create:** `apps/web/lib/calendar-mission-integration.ts`

```typescript
// When a mission is created, auto-create calendar event
export async function createCalendarEventFromMission(mission: Mission): Promise<CalendarEvent>

// When mission execution starts, update event status
export async function updateEventFromMissionExecution(
  eventId: string,
  execution: MissionExecution
): Promise<void>

// When approval is requested, create event with approval_request_id link
export async function createApprovalEvent(approval: ApprovalRequest): Promise<CalendarEvent>

// Validate mission can execute (approval exists, not expired, approval event status is valid)
export async function validateMissionApprovalStatus(
  eventId: string,
  missionId: string
): Promise<{ valid: boolean; reason?: string }>
```

### STAGE 13: Protected API Routes (CRITICAL — 2 hours)

**Remaining routes:** (beyond GET/POST in STAGE 4)

```
GET /api/calendars/[calendarId]
PATCH /api/calendars/[calendarId]
DELETE /api/calendars/[calendarId]

GET /api/calendars/[calendarId]/events/[eventId]
PATCH /api/calendars/[calendarId]/events/[eventId]
DELETE /api/calendars/[calendarId]/events/[eventId]
POST /api/calendars/[calendarId]/events/[eventId]/approve
POST /api/calendars/[calendarId]/events/[eventId]/execute
GET /api/calendars/[calendarId]/conflicts

POST /api/calendars/connections/[provider]
DELETE /api/calendars/connections/[connectionId]
GET /api/calendars/connections/[connectionId]/health
POST /api/calendars/connections/[connectionId]/sync

POST /api/users/preferences
GET /api/users/preferences
PATCH /api/users/preferences

GET /api/events/upcoming
GET /api/events/by-agent/[agentId]
GET /api/events/by-mission/[missionId]
```

### STAGE 14: Realtime Updates (MEDIUM — 1.5 hours)

**Create:** `apps/web/lib/calendar-realtime.ts`

```typescript
export function subscribeToCalendarEvents(
  organizationId: string,
  calendarId: string,
  callback: (event: CalendarEvent) => void
): SubscriptionHandle

export function subscribeToEventUpdates(
  eventId: string,
  callback: (event: CalendarEvent) => void
): SubscriptionHandle

export function subscribeToApprovalUpdates(
  eventId: string,
  callback: (approval: ApprovalRequest) => void
): SubscriptionHandle

export function subscribeToExecutionLinks(
  eventId: string,
  callback: (link: EventExecutionLink) => void
): SubscriptionHandle
```

### STAGE 15: Navigation Integration (QUICK — 0.5 hour)

**Edit:** `apps/web/lib/navigation.ts`

Add to primaryNav:
```typescript
{ label: 'Calendar', href: '/calendar', icon: Calendar }
```

### STAGE 16: Tests (HIGH — 3 hours)

**Create:** `apps/web/__tests__/calendar/`

```typescript
// Auth & Tenancy (4 tests)
- Anonymous request rejected
- Non-member rejected
- Wrong org rejected
- Cross-tenant event read rejected

// Event Lifecycle (8 tests)
- Draft creation
- Schedule transition
- Edit scheduled event
- Reschedule
- Cancel event
- Execution
- Complete
- Immutability of completed

// Timezone (6 tests)
- UTC storage
- Dubai display
- Daylight saving
- Overnight event
- All-day event
- User timezone preference

// Recurrence (5 tests)
- Daily expansion
- Weekly pattern
- Monthly rules
- Exception handling
- Series edit

// Conflicts (5 tests)
- Participant overlap
- Agent overlap
- Resource overlap
- Warning severity
- Blocking severity

// Execution Security (6 tests)
- Missing approval rejected
- Expired approval rejected
- Cancelled event rejected
- Duplicate execution rejected
- Budget breach rejected

// RLS (4 tests)
- User can see own org calendars
- User cannot see other org calendars
- RLS enforced on events
- Cross-org write blocked
```

### STAGE 17: Documentation (MEDIUM — 1 hour)

**Create:**
- `docs/calendar/CALENDAR_ARCHITECTURE.md` — System design, data flow
- `docs/calendar/CALENDAR_SECURITY.md` — RLS, auth, approval enforcement
- `docs/calendar/CALENDAR_INTEGRATIONS.md` — Provider contracts, sync strategy
- `docs/calendar/CALENDAR_FOUNDER_SETUP.md` — Getting started, timezone config
- `docs/phase-reports/CALENDAR_COMMAND_CENTER.md` — Completion report

---

## QUICK START: NEXT 5 TASKS

1. **Add date-fns to package.json**
   ```bash
   cd apps/web && pnpm add date-fns date-fns-tz rrule
   ```

2. **Create calendar dates utility** (1 hour)
   - File: `apps/web/lib/calendar-dates.ts`
   - Functions: timezone conversions, formatting, overlap detection

3. **Create conflict detection utility** (1 hour)
   - File: `apps/web/lib/calendar-conflicts.ts`
   - Query patterns, conflict classification, resolution suggestions

4. **Create EventComposer component** (3 hours)
   - File: `apps/web/components/calendar/event-composer.tsx`
   - Form, validation, auto-conflict display, recurrence builder

5. **Create CalendarCommandCenter component** (2 hours)
   - File: `apps/web/components/calendar/calendar-command-center.tsx`
   - View orchestration, toolbar, realtime subscriptions

---

## CRITICAL DECISION POINTS

### 1. Recurrence Materialization Strategy
**Options:**
- A) Materialize on query (no permanent rows, calculate on demand)
- B) Materialize at creation (pre-expand series into individual events)
- C) Hybrid (materialize within 90 days, expand on demand beyond)

**Recommendation:** Option C (hybrid)
- Benefits: Query performance + minimal storage
- Trade-off: More complex logic
- Implementation: `event_recurrence_cache` table for 90-day window

### 2. External Calendar Import Behavior
**Options:**
- A) Read-only shadow events (mark as external_calendar_event)
- B) Full two-way sync with conflict resolution
- C) One-time import only

**Recommendation:** Option A (read-only initially)
- Security: Minimizes external provider attack surface
- Simplicity: No conflict resolution needed
- Future: Upgrade to option B after proving the model

### 3. Reminder Delivery
**Options:**
- A) Internal notifications only (app & DB)
- B) Email adapter (requires SMTP setup)
- C) SMS/WhatsApp adapters

**Recommendation:** Option A (Phase 6)
- Email adapters in Phase 7
- SMS/WhatsApp require Twilio setup (skip for now)

### 4. Approval Expiration Window
**Current:** 24 hours (hardcoded)

**Enhancement:** Make configurable per organization via settings table

---

## DEPLOYMENT CHECKLIST

Before shipping to production:

- [ ] Migration 0015 runs successfully
- [ ] RLS policies verified (tenant isolation tests pass)
- [ ] All API routes return 401 for anonymous
- [ ] Calendar events cannot be read across org boundaries
- [ ] Approval enforcement verified (mission cannot execute without valid approval_request)
- [ ] Timezone conversion tested (Dubai → NYC → Tokyo)
- [ ] Recurrence expansion tested
- [ ] Idempotency verified (duplicate schedule requests = single execution)
- [ ] No hardcoded data in components
- [ ] No fake calendar events
- [ ] No external calendar write without explicit user action
- [ ] Realtime subscriptions test passed
- [ ] Performance: events query with 1000+ events < 200ms
- [ ] TypeScript strict mode passes
- [ ] Build succeeds with no warnings
- [ ] All 50+ tests pass

---

## SUCCESS CRITERIA

Calendar Command Center Phase 6 is complete when:

1. **Database:** Migration 0015 deployed, RLS policies enforced, tenant isolation confirmed
2. **Types:** All calendar types defined, shared via @moguls/shared-types
3. **API:** 15+ protected endpoints, auth verified, input validated, RLS enforced
4. **UI:** CalendarCommandCenter renders without fake data, real persisted events visible
5. **Integration:** Mission→Calendar, Approval→Calendar, Execution→Calendar links work
6. **Approval:** Scheduled mission requires valid approval_request before execution
7. **Conflict:** Overlaps detected and displayed, no silent changes
8. **Timezone:** All times stored UTC, displayed in user preference (default Dubai)
9. **Recurrence:** Daily/weekly/monthly rules materialize correctly, exceptions work
10. **Realtime:** Event created in one tab appears in other tab within 500ms
11. **Tests:** 50+ tests pass, tenant isolation verified, no cross-org leaks
12. **Security:** No external tokens exposed, no fake data, no unauthorized access
13. **Production Build:** Passes with no errors, ready to deploy

---

## ESTIMATED TIMELINE

| Stage | Hours | Status |
|-------|-------|--------|
| Audit (1) | 2 | ✅ Complete |
| Core Model (2) | 1 | ✅ Complete |
| Shared Types (3) | 1.5 | ✅ Complete |
| API Routes (4-5) | 3.5 | 🟡 Partial |
| Recurrence (6) | 3 | ⏳ TODO |
| Conflict Detection (7) | 2 | ⏳ TODO |
| Dates/Timezone (8) | 2 | ⏳ TODO |
| Components (9) | 8 | ⏳ TODO |
| Reminders (10) | 2.5 | ⏳ TODO |
| Integrations (11) | 2 | ⏳ TODO |
| Remaining API (12-13) | 2 | ⏳ TODO |
| Realtime (14) | 1.5 | ⏳ TODO |
| Navigation (15) | 0.5 | ⏳ TODO |
| Tests (16) | 3 | ⏳ TODO |
| Docs (17) | 1 | ⏳ TODO |
| **TOTAL** | **40 hours** | **25% complete** |

---

## NEXT SESSION PRIORITIES

1. Add date-fns library
2. Create calendar-dates utility
3. Create conflict detection utility
4. Complete EventComposer component
5. Complete CalendarCommandCenter component
6. Implement remaining API routes (PATCH, DELETE, execute)
7. Add recurrence engine (rrule integration)
8. Create tests
9. Deploy and verify

**Recommended:** Focus on top 3 priorities first (utilities + component foundation), then expand to full feature set.
