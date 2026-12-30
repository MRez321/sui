# AGENT_MAP — machine-facing repo map for Threat-Sentinel

Target ≤ 250 lines. Tables, not prose. Zero marketing. Written for a coding agent that has never seen this repo.

────────────────────────────────────────────────────────────────────────────────
1. System in 10 lines + stack + entry points
────────────────────────────────────────────────────────────────────────────────

| Item | Value |
|------|-------|
| Product | Threat-Sentinel — DNS-based threat detection alongside ThreatDNS (Pi-hole v6) and IP-Sentinel |
| Backend | Python 3.12, FastAPI, SQLAlchemy, Alembic, PostgreSQL, APScheduler, argon2 |
| Frontend | React + Vite (single-page shell, no URL router; view keys in App.tsx) |
| UI port (dev) | 15173 (Vite); API proxied to backend:8000 |
| API port | 8000; prefix `/api/v1` |
| Entry: API | `python -m app` (via `app/api/main.py` → `create_runtime_app()` / `create_app()`) |
| Entry: Engine | `python -m app.engine` (collection loop; `--once` for one window) |
| Entry: Dev | `docker compose -f compose.yml -f compose.override.yml up -d` |
| Auth | Session cookie `ts_session` + CSRF (`ts_login_csrf` cookie / `X-Login-CSRF` login header, `X-CSRF-Token` mutation header) |
| Roles | `admin` (all mutations), `operator` (read + alert feedback) |
| Settings source | `config/settings.yaml` + `TS_CONFIG__<SECTION>__<KEY>` env overrides; secrets `TS_ENGINE_DATABASE_URL`, `TS_API_DATABASE_URL`, `TS_MIGRATION_DATABASE_URL`, `TS_THREATDNS_APP_PASSWORD` |

────────────────────────────────────────────────────────────────────────────────
2. Repo topology table
────────────────────────────────────────────────────────────────────────────────

| Path | What lives there | Entry point file |
|------|------------------|------------------|
| `app/api/main.py` | FastAPI app factory, error envelope, health, router registration, SPA fallback | `app/api/main.py:create_app` |
| `app/api/auth.py` | Login/session/logout, CSRF, rate limiting, Principal | `app/api/auth.py:build_auth_router` |
| `app/api/alerts.py` | Alerts list / patch / feedback | `app/api/alerts.py` |
| `app/api/events.py` | DNS event search, count, page, export | `app/api/events.py` |
| `app/api/event_search.py` | Offset-paginated event search | `app/api/event_search.py` |
| `app/api/clients.py` | Client inventory, summary, events, risk, metrics, alerts, domains, timeline | `app/api/clients.py` |
| `app/api/incidents.py` | Incidents CRUD + notes | `app/api/incidents.py` |
| `app/api/domains.py` | Domain search | `app/api/domains.py` |
| `app/api/threat_intel.py` | Feeds, threat-indicator search | `app/api/threat_intel.py` |
| `app/api/lists.py` | Managed + dynamic lists (CRUD, lifecycle, conditions, membership, preview, evaluate, export) | `app/api/lists.py` |
| `app/api/managed_list_actions.py` | Propose actions from managed list revision | `app/api/managed_list_actions.py` |
| `app/api/rules.py` | Detection rules + simulate + version lifecycle | `app/api/rules.py` |
| `app/api/scoring.py` | Scoring revisions lifecycle | `app/api/scoring.py` |
| `app/api/settings.py` | Baseline settings get/patch | `app/api/settings.py` |
| `app/api/users.py` | User CRUD | `app/api/users.py` |
| `app/api/whitelist.py` | Whitelist entries | `app/api/whitelist.py` |
| `app/api/actions.py` | Response actions approve/reject/rollback | `app/api/actions.py` |
| `app/api/permissions.py` | `require_admin` dependency | `app/api/permissions.py` |
| `app/api/audit.py` | `write_audit` seam | `app/api/audit.py` |
| `app/api/pagination.py` | Cursor encode/decode | `app/api/pagination.py` |
| `app/api/response_workflows.py` | Response workflow helpers | `app/api/response_workflows.py` |
| `app/config.py` | Settings model, env overrides, secrets | `app/config.py:load_settings` |
| `app/database/models.py` | 36 SQLAlchemy models | `app/database/models.py` |
| `app/database/connection.py` | Engine creation | `app/database/connection.py:create_database_engine` |
| `app/database/partitions.py` | DNS event partition maintenance | `app/database/partitions.py` |
| `app/database/roles.py` | Test DB role bootstrap | `app/database/roles.py` |
| `app/database/migrations/` | Alembic migrations | `alembic.ini` |
| `app/engine.py` | Collection engine entry (`python -m app.engine`) | `app/engine.py` |
| `app/collector/` | ThreatDNS/IP-Sentinel client, checkpoint, ingest, capabilities | `app/collector/client.py` |
| `app/scheduler/scheduler.py` | APScheduler: collection, analysis, partition maintenance, dynamic list membership | `app/scheduler/scheduler.py:CollectionScheduler` |
| `app/operations/heartbeat.py` | Per-source DB lease + heartbeats | `app/operations/heartbeat.py` |
| `app/detection/` | Alerts, behavioral, signals | `app/detection/alerts.py` |
| `app/dynamic_lists/` | Condition evaluation, membership reconciliation | `app/dynamic_lists/evaluator.py` |
| `app/response/` | Worker, source writer, state, targets, client policy, auto policy, simulator | `app/response/worker.py` |
| `app/scoring/` | Calculator, persistence, analysis, config | `app/scoring/calculator.py` |
| `app/rules/` | Pattern engine, catalog, schemas | `app/rules/pattern_engine.py` |
| `app/threat_intel/` | Feed refresh, adapters, matching | `app/threat_intel/refresh.py` |
| `app/analytics/` | Metrics, baselines | `app/analytics/metrics.py` |
| `app/managed_intelligence/` | Catalog, matching, normalization, staging | `app/managed_intelligence/catalog.py` |
| `app/correlation/` | Correlation engine | `app/correlation/__init__.py` |
| `app/normalization/` | Observation, domains, identity, timestamps | `app/normalization/observation.py` |
| `app/logging.py` | Structured logging | `app/logging.py` |
| `app/dev_api.py`, `app/dev_engine.py` | Dev supervisors | `app/dev_api.py` |
| `ui/src/App.tsx` | Shell, nav groups, view→component mapping, auth state | `ui/src/App.tsx` |
| `ui/src/api/threatSentinelApi.js` | API client, demo transport, error parsing | `ui/src/api/threatSentinelApi.js` |
| `ui/src/api/routeCatalog.js` | 55-route catalog with auth + csrf annotations | `ui/src/api/routeCatalog.js` |
| `ui/src/components/*.tsx` | 17 views + UiPrimitives | `ui/src/components/` |
| `ui/src/utils/` | Formatters, validators | `ui/src/utils/` |
| `ui/src/styles/*.css` | Design tokens + component styles | `ui/src/styles/` |
| `ui/data/demoAdapter.js` | Deterministic sandbox transport | `ui/data/demoAdapter.js` |
| `config/settings.yaml` | Base settings YAML | `config/settings.yaml` |
| `.env.example` | Env var reference (secrets blank) | `.env.example` |
| `compose.yml` | Dev compose (threatdns, ip-sentinel, postgres, dev-init, engine, api, vite) | `compose.yml` |
| `compose.override.yml` | Dev hot-reload overlay | `compose.yml` |
| `scripts/` | Backfill, dev, checks | `scripts/` |
| `tests/` | Unit, integration, contract, recon, docs, fixtures | `tests/` |
| `threat-intel-lists/` | ThreatFox IPs, ipsum, known-bad-domains, suspicious-ips, dark-web-domains, blocklist ipsets | `threat-intel-lists/` |

────────────────────────────────────────────────────────────────────────────────
3. TASK ROUTING TABLE
────────────────────────────────────────────────────────────────────────────────

| Task type | Read these docs first | Then these source files |
|-----------|----------------------|-------------------------|
| Add/change an endpoint | `05-backend/` endpoint template, `wiki/README.md` reading path | `app/api/<domain>.py`, `app/api/main.py`, `ui/src/api/threatSentinelApi.js`, `ui/src/api/routeCatalog.js`, `ui/src/components/<View>.tsx` (if UI calls it) |
| Change a screen | `03-user-guide/<screen>.md`, `TEMPLATES.md` SCREEN section | `ui/src/components/<View>.tsx`, `ui/src/App.tsx` (nav registration), `ui/src/api/threatSentinelApi.js` |
| Change a data model | `05-backend/` models section | `app/database/models.py`, Alembic `migrations/versions/`, API files using the model |
| Touch auth/permissions | `05-backend/` auth section, `AGENT_MAP.md` cross-cutting | `app/api/auth.py`, `app/api/permissions.py`, `app/config.py` (AuthSettings), `ui/src/App.tsx` (role checks) |
| Add a background job | `05-backend/` jobs section, scheduler doc | `app/scheduler/scheduler.py`, `app/operations/heartbeat.py` (leases), model tables if new state |
| Change config | `07-operations/` config reference | `app/config.py`, `config/settings.yaml`, `.env.example`, `compose.yml` |
| Debug a failing flow | `07-operations/` troubleshooting, `06-features/` feature doc | `app/logging.py`, `app/api/audit.py`, `app/database/models.py` (AuditLog/EngineHeartbeat/CollectionGap), `app/scheduler/scheduler.py` |

────────────────────────────────────────────────────────────────────────────────
4. Domain index: screens | endpoints | models | jobs | doc IDs
────────────────────────────────────────────────────────────────────────────────

| Domain | Screens | Endpoints | Models | Jobs | Doc IDs |
|--------|---------|-----------|--------|------|---------|
| auth | /auth | login, logout, session | User, Session | — | — |
| system | — | /api/v1/system/health | EngineHeartbeat | — | — |
| events | /events | events list/count/page/export | DnsEvent, CollectorCheckpoint, CollectionGap | collect | — |
| clients | /clients | clients + 8 sub-resources | Client | — | — |
| alerts | /alerts | alerts list/patch/feedback | Alert, DetectionSignal, Feedback | analyze | FEAT-ALERT-TRIAGE (planned) |
| incidents | /incidents | incidents CRUD + notes | Incident, IncidentAlert, IncidentNote | — | — |
| domains | /domains | domains | Domain | — | — |
| threat-intel | /threat-intel | feeds, threat-intel | Feed, FeedRun, Indicator | feed refresh | — |
| lists | /managed-lists | lists CRUD + lifecycle + entries/matches/revisions | ListRevision, ListEntry | — | — |
| dynamic-lists | /dynamic-lists | dynamic lists CRUD + conditions + membership + preview/evaluate/export | DynamicListDefinition, DynamicListConditionRevision, DynamicListMembership, …History, …Cursor | list membership | — |
| rules | /rules | rules + simulate + version lifecycle | RuleVersion | — | — |
| scoring | /scoring | scoring revisions lifecycle | ConfigRevision | — | — |
| settings | /settings | settings get/patch | ConfigRevision | — | — |
| users | /users | users CRUD | User | — | — |
| whitelist | /whitelist | whitelist CRUD | WhitelistEntry | — | — |
| actions | /actions | actions CRUD + approve/reject/rollback | ResponseAction, ResponseAttempt | response worker | — |

────────────────────────────────────────────────────────────────────────────────
5. Cross-cutting locations
────────────────────────────────────────────────────────────────────────────────

| Concern | Location |
|---------|----------|
| Auth (session, CSRF, rate limit) | `app/api/auth.py`, `app/config.py` (AuthSettings) |
| Authorization (admin vs operator) | `app/api/permissions.py:require_admin`; UI `userRole === 'admin'` checks in components |
| Error envelope | `app/api/main.py:_error_content` → `{"error": {code, message, request_id, fields?}}` |
| Validation (422) | `app/api/main.py:validation_error` |
| Config loading + env overrides | `app/config.py:load_settings`, prefix `TS_CONFIG__` |
| Secrets | `TS_ENGINE_DATABASE_URL`, `TS_API_DATABASE_URL`, `TS_MIGRATION_DATABASE_URL`, `TS_THREATDNS_APP_PASSWORD` |
| Logging | `app/logging.py`; `write_audit` in `app/api/audit.py`; `AuditLog` model |
| Jobs / scheduler | `app/scheduler/scheduler.py`; leases `app/operations/heartbeat.py` |
| i18n | None (English only) |
| Migrations | Alembic, `alembic.ini`, `app/database/migrations/versions/` |

────────────────────────────────────────────────────────────────────────────────
6. Conventions & invariants agents get wrong
────────────────────────────────────────────────────────────────────────────────

- UI routes are view keys in `App.tsx` (`NAV_GROUPS`), not URL routes; single-page shell.
- API prefix is `/api/v1`; prefixes are set inside each router module, not `main.py`.
- Auth: session cookie `ts_session` (HttpOnly); CSRF cookie `ts_login_csrf` + header `X-Login-CSRF` on login; `X-CSRF-Token` on mutations.
- Roles: `admin` = all mutations; `operator` = read all + alert feedback only.
- Deny-by-default: every mutating endpoint checks `require_admin`; GET endpoints allow any authenticated principal.
- Settings env overrides use `TS_CONFIG__<SECTION>__<KEY>` (lowercase, `__` → `.`); unknown keys rejected.
- Engine: one instance; per-source DB lease is the hard mutex (TTL 90s); APScheduler with 3 single-worker executors.
- `app = create_runtime_app() if TS_API_DATABASE_URL else create_app()` — no DB URL ⇒ no engine/static serving.
- Response actions use `Idempotency-Key`; `request_key` + `request_payload_hash` uniqueness enforced.
- List/rule/scoring lifecycle: draft → stage → activate → retire → archive; one active + one draft per kind enforced by partial unique indexes.
- `dns_events` is range-partitioned by `query_time`; partition maintenance roll-forwards today + 7 days.
- Never hand-edit `manifest.json`; regenerate from frontmatter.

────────────────────────────────────────────────────────────────────────────────
7. DOC MAINTENANCE CONTRACT
────────────────────────────────────────────────────────────────────────────────

1. `git diff --name-only <base>..HEAD` → changed repo paths.
2. Match paths against `wiki/_index/manifest.json` `reverse_index` → affected doc IDs.
3. Update those docs (templates in `_index/TEMPLATES.md`); bump `verified_at_commit` to `git rev-parse --short HEAD`.
4. Regenerate `manifest.json` from frontmatter (never hand-edit).
5. Update `AGENT_MAP.md` only if topology/routing changed.
6. Docs ship in the SAME change as the code.

────────────────────────────────────────────────────────────────────────────────
8. Hard rules
────────────────────────────────────────────────────────────────────────────────

- Code is truth; existing docs may be stale — never copy blindly.
- Document current behavior only. No history, roadmaps, "planned vs implemented", TODOs, changelogs, or "coming soon".
- Never invent behavior; if genuinely ambiguous, add a short `> Verify:` note.
- Never modify application code. Only create/edit files under `wiki/`.
- No stub or placeholder files. A doc is complete or not yet started.
- Keep doc IDs stable; never reuse.
- Relative cross-links only.
