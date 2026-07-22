# Known Limitations — MOGULS OS (Phase 1)

## Honest gaps (not simulated-as-live)

1. **Authentication missing.** No login, session, or cookie handling in the web app. `x-organization-id` / `x-user-id` are taken from env (single fixed tenant) in the orchestrator. Real multi-tenant auth is unbuilt (Phase 5+).
2. **Mogul domain engines are stubs.** `finance-engine`, `crm`, `strategy-engine`, `build-engine`, `content-engine`, `operations-engine`, `governance-engine`, `workforce-engine`, `company-twin` are ~40–55 LOC of math helpers — not business logic. COMPLETENESS_CHECKLIST.md confirms this.
3. **Model providers not connected.** No `OPENAI_API_KEY` / `ANTHROPIC_API_KEY` etc. in `.env`. The worker's "plan-mission" job currently records an event but does not call an LLM (no provider configured). Mission planning is structural, not model-driven yet.
4. **Redis is local Docker.** Supabase provides no Redis; BullMQ runs on a local container. No serverless/Upstash fallback yet.
5. **Secondary pages are scaffolds.** Pages under `/empire`, `/moguls`, `/council`, `/workflows`, etc. render but most lack real data binding; they degrade to empty states when backend is offline (honest, not faked).
6. **No streaming/retry/branch in chat.** Canvas send is a single POST + inline system message; streaming, stop, retry, edit-resend (Phase 2/6) are not implemented.
7. **Demo data labeling.** Seed projects are not flagged `[DEMO]` in the UI consistently (Phase 3 requires explicit DEMO labeling).
8. **Repo-wide ESLint flat-config gap.** `@moguls/web` lint now passes (clean). However, several packages (`shared-types`, `database`, `worker`, `tool-registry`, etc.) fail `pnpm lint` with _"ESLint couldn't find an eslint.config.js"_ — they were authored against the legacy `.eslintrc` format and were never migrated to ESLint v9 flat config. This is pre-existing tech debt, not introduced this session. Fix = add a flat `eslint.config.js` per package or a shared root config. Out of Phase 1 scope; tracked here.

## Blockers

- None preventing local dev. Production needs: auth, provider keys, serverless Redis, and real engine logic.

## Explicitly NOT claimed as live

- No external integration (GitHub/Slack/Stripe/etc.) is operational — no health check passes for them.
- No live metrics are manufactured; all numbers come from stored rows or `null` (offline) states.
