# Phase 0 ledger — recon complete

## Session
2026-12-29 | threat-sentinel repo at commit `ce362e5`

## What was audited (read directly from code)
- `threat-sentinel/ui/src/App.tsx` — full: 17 nav views, 4 nav groups, view→component mapping, demo/live mode, session check, logout flow
- `threat-sentinel/app/api/main.py` — full: FastAPI factory, error envelope (`{"error": {code,message,request_id,fields?}}`), health endpoints, router registration order, SPA fallback
- `threat-sentinel/app/api/auth.py` — full: Argon2id login/session/logout, CSRF cookies, rate limiting, Principal shape, `current_principal`
- `threat-sentinel/app/api/permissions.py` — `require_admin` (deny-by-default; role == "admin")
- `threat-sentinel/app/config.py` — full: Settings model, env override prefix `TS_CONFIG__`, secret env names, validation rules
- `threat-sentinel/app/database/models.py` — full: 36 SQLAlchemy models (Source through DynamicListEvaluationCursor)
- `threat-sentinel/app/scheduler/scheduler.py` — full: CollectionScheduler, 4 job families, leases, heartbeats
- `threat-sentinel/app/engine.py` — head: collection loop entry points (`python -m app.engine`, `--once`)
- `threat-sentinel/ui/src/api/routeCatalog.js` — full: 55-route catalog with auth + csrf annotations
- `threat-sentinel/app/api/alerts.py` — alerts list/patch/feedback
- `threat-sentinel/app/api/*.py` route decorators — all route files enumerated
- `threat-sentinel/config/settings.yaml` — full settings YAML
- `threat-sentinel/.env.example` — full env var reference
- `threat-sentinel/compose.yml` — dev compose: threatdns, ip-sentinel, postgres, dev-init, engine, api, vite
- `threat-sentinel/refs/threat-sentinel-route-inventory.json` — 55 route inventory

## What exists under wiki/
- `wiki/_index/TEMPLATES.md` — the three mandatory templates + style rules (verbatim contract)
- `wiki/_index/inventory.json` — coverage contract: 17 screens, 55 endpoints, 36 data models, 4 jobs, 3 integrations, 39 config/env, 2 roles; statuses flipped to `complete` per domain as docs are written
- `wiki/_index/PROGRESS.md` — this file
- `wiki/_index/manifest.json` — derived from frontmatter (72 docs, 72 reverse_index entries)
- `wiki/AGENT_MAP.md` — machine-facing map
- `wiki/README.md` — human navigation + reading paths
- Category skeletons `01-overview` … `07-operations` created

## Phase 1 domains written (docs complete, manifest regenerated)
- Alerts (5 docs), Incidents (7 docs), Rules (8 docs): complete; manifest 20 docs / 47 reverse_index entries (baseline)
- Settings + Users (9 docs): complete; manifest regenerated to 29 docs / 67 reverse_index entries
- Whitelist + Actions (10 docs):
  - `wiki/03-user-guide/whitelist.md` (SCREEN-WHITELIST)
  - `wiki/03-user-guide/actions.md` (SCREEN-ACTIONS)
  - `wiki/05-backend/whitelist-list.md` (ENDPOINT-WHITELIST-LIST)
  - `wiki/05-backend/whitelist-create.md` (ENDPOINT-WHITELIST-CREATE)
  - `wiki/05-backend/whitelist-revoke.md` (ENDPOINT-WHITELIST-DELETE)
  - `wiki/05-backend/actions-list.md` (ENDPOINT-ACTIONS-LIST)
  - `wiki/05-backend/actions-create.md` (ENDPOINT-ACTIONS-CREATE)
  - `wiki/05-backend/actions-decision.md` (ENDPOINT-ACTIONS-DECISION — covers approve/reject/rollback; inventory has separate EP-ACTIONS-APPROVE/REJECT/ROLLBACK IDs)
  - `wiki/06-features/response-whitelist.md` (FEAT-RESPONSE-WHITELIST)
  - `wiki/06-features/response-actions.md` (FEAT-RESPONSE-ACTIONS)
- Scoring (5 docs): screen + 3 endpoints + feature
- Clients (5 docs): screen + list/get/subresources + feature
- Events (5 docs): screen + list/export/page/count + feature
- Domains (3 docs): screen + endpoint + feature
- Threat Intel (3 docs): screen + feeds/indicators + feature
- Dynamic Lists (5 docs): screen + list/create/lifecycle + feature
- Managed Lists (5 docs): screen + list/create/lifecycle + feature

Current manifest: 81 docs / 81 reverse_index entries.

## Conventions discovered
- UI routes are view keys in `App.tsx` (`NAV_GROUPS`), not URL routes; the app is a single-page shell backed by Vite dev server on port 15173 (prod API serves `ui/dist`).
- API prefix is `/api/v1`. Auth is session cookie `ts_session` + CSRF (`ts_login_csrf` cookie / `X-Login-CSRF` header on login, `X-CSRF-Token` on mutations).
- Roles: `admin` and `operator`. Admin required for all mutations on rules/lists/scoring/settings/users/actions/whitelist/incidents-create and PATCH alerts. Operators can read everything + submit alert feedback.
- Error envelope: `{"error": {"code": "...", "message": "...", "request_id": "...", "fields?"}}`; 422 validation uses same envelope with `code: "validation_failed"`.
- Settings overridden via `TS_CONFIG__<SECTION>__<KEY>` env vars (lowercase, `__` → `.`). Secrets are `TS_ENGINE_DATABASE_URL`, `TS_API_DATABASE_URL`, `TS_MIGRATION_DATABASE_URL`, `TS_THREATDNS_APP_PASSWORD`.
- Engine runs one instance; per-source DB lease is the hard mutex; APScheduler with 3 executors (collection, analysis, list_membership, 1 worker each).
- Commit used for `verified_at_commit`: `ce362e5` (threat-sentinel).

## Gotchas
- Route paths in `routeCatalog.js` are authoritative for frontend auth/csrf annotations; `main.py` registers routers without visible prefixes in the file read — prefixes are set inside each router module.
- `app = create_runtime_app() if TS_API_DATABASE_URL else create_app()` — no DB URL means no engine/static serving (test/dev mode).
- Existing repo docs (`docs/`, `AGENTS.md`, `API_REFERENCE.md`) may be stale; code only.
- Endpoint frontmatter arrays must quote each element (YAML flow sequences break on `{alert_id}` braces).
- Each doc ends with `Source: ...` line of repo-relative paths.
- Frontmatter fields: `id`, `title`, `audience`, `sources`, `endpoints` (quoted array), `screens`, `verified_at_commit: ce362e5`.
- `manifest.json` regenerated from frontmatter via Python script after each domain; never hand-edited.

## Sampling decisions
- CRUD lifecycle (lists, rules, scoring, dynamic lists) follows identical draft→stage→activate→retire→archive pattern; one representative doc covers the pattern with per-domain variations noted.
- UI components share `UiPrimitives.tsx` (EmptyState, ErrorBanner, LoadingRows, Modal, ScoreBar, StateText, ToastStack).

## Remaining Phase 1 domains (screen + endpoints + feature each)
- Alerts/Incidents/Rules/Settings/Users/Whitelist/Actions: DONE
- Scoring/Clients/Events/Domains/Threat-Intel/Dynamic-Lists/Managed-Lists: DONE

## Infrastructure docs written (docs complete, manifest regenerated to 81 docs / 81 reverse_index entries)
- `01-overview/architecture.md` (OVERVIEW-ARCHITECTURE)
- `01-overview/auth-model.md` (OVERVIEW-AUTH-MODEL)
- `01-overview/data-model.md` (OVERVIEW-DATA-MODEL)
- `02-getting-started/setup.md` (GETTING-STARTED-SETUP)
- `04-frontend/ui-structure.md` (FRONTEND-UI-STRUCTURE)
- `05-backend/app-factory.md` (BACKEND-APP-FACTORY)
- `07-operations/scheduler.md` (OPERATIONS-SCHEDULER)
- `07-operations/health-checks.md` (OPERATIONS-HEALTH)
- `07-operations/config-reference.md` (OPERATIONS-CONFIG)

## All wiki doc categories complete
- Phase 0 scaffolding: complete
- Phase 1 product docs: all domains complete (Alerts, Incidents, Rules, Settings, Users, Whitelist, Actions, Scoring, Clients, Events, Domains, Threat Intel, Dynamic Lists, Managed Lists)
- Infrastructure docs: complete

## Next Steps
- Wiki documentation build complete at 81 docs / 81 reverse_index entries, manifest regenerated from frontmatter, inventory statuses updated.
