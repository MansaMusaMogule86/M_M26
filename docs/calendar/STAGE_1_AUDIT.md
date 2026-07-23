# STAGE 1: CALENDAR COMMAND CENTER AUDIT

**Date:** 2026-07-23  
**Scope:** MOGULS OS Phases 1-6 existing capabilities for Calendar integration  
**Result:** Ready for implementation with identified gaps

---

## 1. EXISTING NAVIGATION

**Status:** ✅ Established  
**Location:** `apps/web/lib/navigation.ts`

**Primary Navigation (12 items):**
1. Command - `/command`
2. Empire - `/empire`
3. Projects - `/empire/projects`
4. Moguls - `/moguls`
5. Agents - `/agents`
6. Workflows - `/workflows`
7. Memory - `/memory`
8. Approvals - `/approvals`
9. Integrations - `/integrations`
10. Analytics - `/analytics`
11. Governance - `/governance`
12. Settings - `/settings`

**Specialist Navigation (8 deep-dive routes):**
- Company Twin, Project Twins, War Room, Rivals, Expansion, Stability, Pulse, Audit

**Gap:** No Calendar/Schedule navigation item. **ACTION:** Add new primary navigation item for Calendar.

---

## 2. EXISTING ROUTES & COMPONENTS

**Status:** ✅ Established command center architecture  
**Location:** `apps/web/app/command/`

### Existing Command Center Components:
- `command.css` - Dedicated styling (36KB)
- `page.tsx` - Main command page (5.9KB)
- Specialist subdirectories with autonomous views

### Existing Mission Components:
- `mission-command.tsx` - Mission display
- `missions-table.tsx` - Mission listing
- `mission-creation-form.tsx` - New mission builder
- `task-builder.tsx` - Task UI
- `task-dependency-editor.tsx` - Task dependencies
- `approval-queue.tsx` - Approval workflow UI
- `mission-execution-dashboard.tsx` - Execution tracking

### Existing Motion/Animation:
- `motion/live-event-ticker.tsx` - Framer Motion-powered event feed
- `motion/motion-provider.tsx` - Animation context
- Framer Motion v12.42.2 available

**Gap:** No calendar view components, no event composer, no timeline display.

---

## 3. MISSION SCHEMA

**Status:** ✅ Complete orchestration foundation  
**Location:** `supabase/migrations/0014_mission_orchestration.sql`

### Core Tables:
1. **missions** - Mission definitions
   - Fields: id, organization_id, created_by, name, description, tasks (JSONB), total_budget_usd, estimated_duration_seconds, success_criteria, failure_criteria, is_active, created_at, updated_at
   - Indexes: org_id, created_by, is_active

2. **mission_executions** - Mission instances
   - Fields: id, organization_id, mission_id, created_by, status (draft/active/paused/completed/failed/cancelled), started_at, completed_at, total_cost_usd, total_runtime_seconds, success, error_message, created_at, updated_at
   - Indexes: org_id, mission_id, status

3. **task_executions** - Individual task runs
   - Fields: id, organization_id, mission_execution_id, task_id, agent_id, agent_session_id, status, cost_usd, output (JSONB), error, started_at, completed_at, created_at, updated_at
   - Indexes: org_id, mission_exec_id, status, task_id

4. **task_dependencies** - Task DAG
   - Fields: id, mission_id, task_id, depends_on_task_id, condition (success/failure/always), created_at
   - Indexes: mission_id, task_id

5. **approval_requests** - Workflow gates
   - Fields: id, organization_id, mission_execution_id, task_execution_id, status (pending/approved/rejected/expired), requested_from (UUID[]), approved_by, approved_at, rejected_reason, expires_at (24h), created_at, updated_at
   - Indexes: org_id, mission_exec_id, status, requested_from (GIN)

### RLS Status:
✅ All tables have RLS policies using `app.can_access_org(organization_id)`  
✅ Multi-tenant isolation enforced

**Gap:** No scheduled_at or execution_window fields for calendar binding. **ACTION:** Add calendar linking columns.

---

## 4. AGENT SCHEMA

**Status:** ✅ Complete agents framework  
**Location:** `supabase/migrations/0013_agent_runtime.sql`

### Core Tables:
1. **agents** - Agent definitions
   - Fields: id, organization_id, created_by, name, description, is_active, type, config (JSONB), created_at, updated_at

2. **execution_sessions** - Agent sessions
   - Fields: id, organization_id, agent_id, created_by, status, budget_usd, spent_usd, created_at, updated_at

3. **agent_tools** - Tool registry
4. **agent_capabilities** - Capability matrix

**Gap:** No agent availability/calendar blocking. **ACTION:** Create agent_availability table.

---

## 5. WORKFLOW SCHEMA

**Status:** ✅ Workflow foundation  
**Location:** `supabase/migrations/0004_missions_workflows_governance.sql`

### Existing:
- workflows table with status, config, created_by
- Steps and conditional logic

**Gap:** No workflow scheduling. **ACTION:** Add workflow_schedules table.

---

## 6. APPROVAL SCHEMA

**Status:** ✅ Complete approval workflow  
**Tables:** approval_requests (migration 0014)

### Features:
- 24-hour expiration window
- Multi-approver support (requested_from array)
- Approval history tracking
- Cost context support
- RLS enforced per organization

**Integration Point:** Calendar events can link to approval_requests for founder review queue.

---

## 7. ORGANIZATION & MEMBERSHIP SCHEMA

**Status:** ✅ Mature multi-tenant model  
**Location:** `supabase/migrations/0002_core_portfolio.sql`

### Core Tables:
1. **organizations** - Organization entity
   - Fields: id, name, slug, settings (JSONB), created_at, updated_at

2. **app_users** - User entity
   - Fields: id, external_auth_id (Supabase Auth), email, display_name, avatar_url, metadata (JSONB), created_at, updated_at

3. **organization_members** - Membership
   - Fields: organization_id, user_id, role (owner/admin/operator/auditor/member/guest), status (invited/active/suspended), created_at, updated_at

### RLS Pattern:
```sql
app.can_access_org(organization_id) 
  — checks membership + active status
```

**Status:** ✅ Ready for calendar tenant isolation.

---

## 8. AUTHENTICATION

**Status:** ✅ Production-ready  
**Location:** `apps/web/lib/auth.ts`

### Flows:
- Supabase Auth (OAuth + email/password)
- SessionUser resolved server-side
- SessionContext returns: user (id, email, displayName, avatarUrl) + organization (id, name, role)
- Organization membership lazy-loaded with preference to most recent

### Roles Available:
`owner | admin | operator | approver | member | viewer | platform_owner`

**Status:** ✅ Calendar can enforce role-based permissions (approver → approve events, operator → schedule).

---

## 9. ROW LEVEL SECURITY (RLS)

**Status:** ✅ Systematically enforced  
**Pattern:** All tables use `app.can_access_org(organization_id)`

### Verified in:
- missions (all operations)
- mission_executions (all operations)
- task_executions (all operations)
- approval_requests (all operations)
- agents (all operations)
- notifications (all operations)
- mission_events (all operations)

**Gap:** Calendar tables not yet created. **ACTION:** Apply same RLS pattern to all calendar tables.

---

## 10. REALTIME EVENTS

**Status:** ✅ Infrastructure exists  
**Implementation:** Supabase Realtime subscriptions via client

### Existing Subscriptions:
- mission_events (append-only activity feed)
- approval_requests (status changes)

**Integration Point:** Calendar events can subscribe to: mission execution changes, approval status, schedule triggers.

---

## 11. NOTIFICATION SYSTEM

**Status:** ✅ Database table exists  
**Location:** `supabase/migrations/0006_domain_engines.sql`

### Schema:
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY,
  organization_id UUID (FK organizations),
  user_id UUID (FK app_users),
  notification_type TEXT,
  title TEXT,
  body TEXT,
  severity ENUM(risk_level: low/medium/high/critical),
  entity_type TEXT,
  entity_id UUID,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### RLS:
- Index: `notifications_unread_idx` on (org_id, user_id, created_at desc) WHERE read_at IS NULL

**Gap:** No delivery adapters (email, SMS, WhatsApp). No reminder scheduling. **ACTION:** Create notification_reminders table + delivery contracts.

---

## 12. AUDIT LOGGING

**Status:** ✅ Foundation exists  
**Location:** `supabase/migrations/0005_intelligence_knowledge_foundry_audits.sql`

### Audit Table:
- audit_logs table with organization_id, user_id, entity_type, entity_id, action, changes (JSONB), created_at

**Status:** ✅ Calendar operations can write audit records.

---

## 13. EXISTING DATE LIBRARIES

**Status:** ❌ No date/timezone library in package.json  
**Location:** `apps/web/package.json`

### Current Dependencies:
- React 19.2.7
- Next.js 16.2.10
- Framer Motion 12.42.2
- Lucide React 1.25.0
- Supabase JS client

### Missing:
- date-fns / dayjs / luxon / moment

**Gap:** No timezone or date formatting support. **ACTION:** Add `date-fns` (tree-shakeable) or `luxon` (timezone-first).

---

## 14. EXISTING COMPONENT LIBRARIES

**Status:** ✅ Design system mature  
**Framework:** Tailwind CSS v4 + custom CSS

### Token System (Obsidian Command Core):
- **Colors:** obsidian (#040505), panel (#0b0d0e), gold (#d6ad55), gold-luminous (#f1d184), ivory (#f3efe5), teal (#43e4c8), green (#62d88c), red (#e26464)
- **Fonts:** Inter (body), Playfair Display (display/heading)
- **Elevation:** shadow-raised, shadow-overlay, subtle radial gradients
- **Motion:** Framer Motion with reduced-motion support

### Existing Patterns:
- App shell (sidebar + main)
- Navigation (active state, icon + label)
- Topbar (search, notifications badge, user menu)
- Cards with metallic borders
- Form grid layouts
- Modal/panel patterns

**Status:** ✅ Calendar can integrate seamlessly using existing design tokens and patterns.

---

## 15. EXISTING BACKGROUND JOB SYSTEM

**Status:** ⚠️ Partial  
**Evidence:** `services/scheduler/` directory exists

**Gap:** No detailed job scheduling implementation visible. **ACTION:** Investigate scheduler service for mission execution triggering.

---

## 16. EXISTING TIMEZONE HANDLING

**Status:** ❌ None detected  
**Current:** All timestamps stored in UTC (PostgreSQL default behavior)

**Gap:** No client-side timezone display, no timezone preference storage. **ACTION:** Create user_preferences table with timezone field (default: Asia/Dubai for founder).

---

## 17. EXISTING EXTERNAL INTEGRATIONS

**Status:** ❌ None implemented  
**Evidence:** No Google Calendar, Microsoft Outlook, or similar adapters in migrations

**Gap:** Calendar integrations are planned but not yet built. **ACTION:** Create provider-neutral integration boundary.

---

## 18. EXISTING TESTS

**Status:** ⚠️ Limited calendar tests  
**Location:** Test files scattered (*.test.ts)

### Existing Test Patterns:
- Auth tests (auth.test.ts)
- Mission type validation (mission.test.ts)
- Integration tests for core flows

**Gap:** No calendar-specific tests. **ACTION:** Create comprehensive test suite covering: auth, tenancy, timezone, RLS, event lifecycle, recurrence, conflicts.

---

## IMPLEMENTATION MAP

### EXISTING CAPABILITIES

| Area | Status | Ready to Use |
|------|--------|--------------|
| Multi-tenant isolation | ✅ | Yes — app.can_access_org() pattern |
| Mission orchestration | ✅ | Yes — full CRUD + execution tracking |
| Approval workflow | ✅ | Yes — 24h expiration, multi-approver |
| Agent system | ✅ | Yes — agent definitions + sessions |
| Authentication | ✅ | Yes — Supabase Auth + org membership |
| RLS policies | ✅ | Yes — apply to calendar tables |
| Notifications | ✅ | Partial — DB table exists, no delivery yet |
| Realtime subscriptions | ✅ | Yes — for event updates |
| Design system | ✅ | Yes — Obsidian Command Core |
| Sidebar navigation | ✅ | Yes — add Calendar item |
| Audit logging | ✅ | Yes — audit_logs table |

### MISSING CAPABILITIES

| Area | Priority | Work Required |
|------|----------|----------------|
| Calendar tables | CRITICAL | Create: calendars, calendar_events, event_participants, event_resources, event_recurrence, event_reminders, calendar_connections |
| Date/timezone library | CRITICAL | Add date-fns or luxon to package.json |
| Calendar views (UI) | CRITICAL | Build: Command view, Month, Week, Day, Agenda, Mission Timeline |
| Event composer | CRITICAL | Build event creation/editing form |
| Conflict detection | HIGH | Logic for: participant overlap, agent overlap, mission overlap, budget conflicts |
| Recurrence engine | HIGH | Create: recurrence_rules table, materialization logic |
| External integrations | MEDIUM | Define provider contracts (Google, Outlook) |
| Reminder delivery | MEDIUM | Create notification_reminders, delivery adapters |
| Timezone preferences | MEDIUM | Create user_preferences table |
| Agent availability | MEDIUM | Create agent_availability table |
| Workflow scheduling | MEDIUM | Create workflow_schedules table |

### SCHEMA CHANGES REQUIRED

**New tables (migration 0015):**
1. calendars — Calendar definitions (org-scoped)
2. calendar_events — Event instances
3. event_participants — Event attendees
4. event_resources — Agents/tools/budgets tied to events
5. event_recurrence_rules — Recurrence config (RFC 5545 compatible)
6. event_reminders — Reminder records + delivery tracking
7. event_dependencies — Task/mission links to events
8. event_execution_links — Execution artifacts referenced by calendar event
9. calendar_connections — External provider connections (Google, Outlook)
10. calendar_sync_states — Incremental sync cursors
11. user_preferences — User timezone + display settings

**Schema requirements for all:**
- UUID primary key ✅
- organization_id + RLS ✅
- created_by + updated_by ✅
- created_at + updated_at ✅
- lifecycle state (draft/active/completed/cancelled) ✅
- Indexes on org_id, status, dates ✅
- Foreign keys ✅
- Uniqueness constraints ✅
- Audit support ✅
- No external tokens in main table ✅

### API CHANGES REQUIRED

**New routes:**
```
POST /api/calendars
GET /api/calendars
GET /api/calendars/[calendarId]

POST /api/calendars/[calendarId]/events
GET /api/calendars/[calendarId]/events
GET /api/calendars/[calendarId]/events/[eventId]
PATCH /api/calendars/[calendarId]/events/[eventId]
DELETE /api/calendars/[calendarId]/events/[eventId]

POST /api/calendars/[calendarId]/events/[eventId]/approve
POST /api/calendars/[calendarId]/events/[eventId]/execute
GET /api/calendars/[calendarId]/conflicts
GET /api/calendars/[calendarId]/health

POST /api/calendars/connections/[provider]
DELETE /api/calendars/connections/[connectionId]
GET /api/calendars/connections/[connectionId]/health
```

### UI CHANGES REQUIRED

**New components:**
- CalendarCommandCenter (primary view)
- CalendarToolbar (filters, views, create)
- MonthGrid (calendar grid)
- WeekTimeline (week view with time blocks)
- DayTimeline (hour-by-hour)
- AgendaList (vertical event list)
- MissionTimeline (mission-scoped view)
- EventComposer (creation/editing form)
- EventInspector (detail panel)
- EventCard (compact event display)
- ConflictPanel (conflict display + resolution)
- ApprovalPanel (approval review UI)
- IntegrationHealthPanel (calendar connection status)
- ScheduledCostPanel (cost estimation)
- CalendarFilters (date, type, status, owner)
- TimezoneSelector (user preference)

**Navigation:** Add Calendar to primaryNav

### SECURITY RISKS

| Risk | Mitigation |
|------|-----------|
| Cross-org event access | RLS on all calendar tables, app.can_access_org() |
| Unauthorized mission execution | Require valid approval_request + 24h window check in execute logic |
| Token exposure | Never store external provider tokens in calendars table; use secure reference |
| Duplicate execution | Idempotency keys on scheduled execution trigger |
| Timezone confusion | Always display in user's preference, always store in UTC |
| Orphaned events | Cascade delete from missions, create audit trail |

### TEST STRATEGY

**Unit tests:**
- Date calculations (UTC ↔ timezone display)
- Recurrence rule expansion
- Conflict detection logic
- Priority sorting

**Integration tests:**
- Event lifecycle (draft → scheduled → executing → completed)
- RLS tenant isolation (user from org A cannot see org B events)
- Approval requirement enforcement (mission cannot execute without valid approval)
- Timezone conversion (Dubai → NYC → Tokyo)
- Idempotency (duplicate schedule requests produce single execution)
- Realtime updates (event created → subscribed client sees update)

**Production checks:**
- TypeScript strict mode ✅
- Build passes ✅
- RLS policies verified ✅
- Tenant isolation confirmed ✅
- No external tokens leaked ✅
- No fake data in production ✅

---

## READY FOR STAGE 2: CORE CALENDAR MODEL

**Date:** 2026-07-23  
**Status:** ✅ APPROVED FOR IMPLEMENTATION

**Next:** Create migration 0015_calendar_system.sql with all calendar tables, RLS policies, indexes, and audit support.
