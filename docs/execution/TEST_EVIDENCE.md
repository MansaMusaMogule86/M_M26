# Test Evidence — MOGULS OS (Phase 1)

## Static verification

| Check                | Command                                 | Result                   | Date       |
| -------------------- | --------------------------------------- | ------------------------ | ---------- |
| Typecheck (all pkgs) | `pnpm typecheck`                        | 47/47 pass               | 2026-07-20 |
| Repository validator | `python scripts/validate-repository.py` | pass (327,877 files)     | 2026-07-20 |
| Secret scan (source) | grep service_role/sbp_/sk-              | clean (tenant flag only) | 2026-07-20 |
| `.env` gitignore     | `git check-ignore .env`                 | ignored (no leak)        | 2026-07-20 |

## Live runtime verification

| Check               | Endpoint                  | Result                                         |
| ------------------- | ------------------------- | ---------------------------------------------- |
| Orchestrator health | `GET :4000/health`        | 200 `{"status":"ok"}`                          |
| Mission create      | `POST :3000/api/missions` | 200, id `29d58eb9…` then `9d5f6b50…`           |
| Queue consumption   | worker log                | `job completed plan-29d58eb9`, `plan-9d5f6b50` |
| Persistence         | Supabase `missions`       | rows present, status `awaiting_approval`       |
| Events              | Supabase `mission_events` | 4 events written                               |

## Lint / Unit / Build (Phase 1 acceptance)

- `pnpm lint` — see log `/tmp/p1_lint.log`
- `pnpm test` — see log `/tmp/p1_test.log`
- `pnpm --filter @moguls/web build` — see log `/tmp/p1_build.log`

(Results appended on completion.)
