# File Ownership — MOGULS OS (Phase 1)

Rule: one file, one active owner. Shared contracts owned by Lead.

| File / Area                                            | Phase 1 Owner                 | Status                                               |
| ------------------------------------------------------ | ----------------------------- | ---------------------------------------------------- |
| `apps/web/app/command/page.tsx`                        | Command Intelligence engineer | working (wired this session)                         |
| `apps/web/components/command/intelligence-canvas.tsx`  | Command Intelligence engineer | working (wired to /api/missions)                     |
| `apps/web/components/command/company-context-rail.tsx` | Command Intelligence engineer | working                                              |
| `apps/web/components/command/live-execution-rail.tsx`  | Command Intelligence engineer | working                                              |
| `apps/web/components/command/command-composer.tsx`     | Command Intelligence engineer | working                                              |
| `apps/web/app/api/missions/route.ts`                   | API / integrations engineer   | working                                              |
| `apps/orchestrator/src/*`                              | Mission runtime engineer      | working                                              |
| `apps/worker/src/*`                                    | Mission runtime engineer      | working                                              |
| `packages/database/src/*`                              | Database / Supabase engineer  | working                                              |
| `supabase/migrations/*`                                | Database / Supabase engineer  | working (10 applied)                                 |
| `packages/*-engine` (8 Mogul + domain)                 | Domain engineer               | **stub** (math helpers only — see KNOWN_LIMITATIONS) |
| `apps/web/app/empire/**`                               | Empire Portfolio engineer     | partial (Phase 3)                                    |
| `apps/web/app/auth/**`                                 | Security / RLS engineer       | **missing** (Phase 5+)                               |
| `docs/execution/*`                                     | Lead                          | maintained                                           |

Cross-cutting contracts (`@moguls/shared-types` mission schema, tenant `withTenant`) owned by Lead.
