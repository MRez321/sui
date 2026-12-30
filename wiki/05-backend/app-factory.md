---
id: BACKEND-APP-FACTORY
title: Backend app factory and routers
audience: [developer]
sources:
  - app/api/main.py
  - app/api/auth.py
  - app/api/permissions.py
  - app/api/pagination.py
  - app/api/audit.py
endpoints: ["GET /health/live", "GET /health/ready", "GET /health/partitions", "GET /api/v1/system/health"]
screens: []
verified_at_commit: ce362e5
---

# Backend app factory and routers

## App factory

`create_app()` builds the FastAPI application: CORS middleware, state (database engine, auth settings, API settings, clock, `api_error`, rate limiters), request security middleware (request_id, `X-Request-ID` header, `ts_login_csrf` cookie on GET without it, `Cache-Control: no-store` on auth paths), exception handlers (HTTP error envelope, 422 validation with `fields`, 503 database), health endpoints, router registration, SPA fallback.

`create_runtime_app()` loads `config/settings.yaml`, creates the database engine, and wires `create_app`.

## Error envelope

All errors return `{"error": {"code", "message", "request_id", "fields?"}}`; `request_id` is a UUID set on every request and echoed in the `X-Request-ID` response header. 422 validation includes a `fields` list of `{path, code}`.

## Health endpoints

| Endpoint | Auth | Returns |
|----------|------|---------|
| GET /health/live | none | `{"live": true}` |
| GET /health/ready | none | `{"ready": bool}` (DB `SELECT 1`) |
| GET /health/partitions | none | DNS event partition coverage (today + 7 days) |
| GET /api/v1/system/health | any authenticated | engine heartbeats + collector checkpoint freshness |

## Routers

All routers are registered under `/api/v1` inside each router module (`main.py` does not add prefixes):

| Router | File |
|--------|------|
| auth | `app/api/auth.py:build_auth_router` |
| alerts | `app/api/alerts.py` |
| events | `app/api/events.py` |
| clients | `app/api/clients.py` |
| incidents | `app/api/incidents.py` |
| domains | `app/api/domains.py` |
| threat_intel | `app/api/threat_intel.py` |
| lists | `app/api/lists.py` |
| managed_list_actions | `app/api/managed_list_actions.py` |
| rules | `app/api/rules.py` |
| scoring | `app/api/scoring.py` |
| settings | `app/api/settings.py` |
| users | `app/api/users.py:build_users_router` |
| whitelist | `app/api/whitelist.py` |
| actions | `app/api/actions.py` |

## Shared helpers

- `app/api/pagination.py`: cursor encode/decode (`encode_cursor`/`decode_cursor` with scope, filters, position keys).
- `app/api/audit.py`: `write_audit` seam (operation, target, outcome, details).
- `app/api/permissions.py`: `require_admin` dependency (deny-by-default, role == "admin").
- `app/api/response_workflows.py`: response workflow helpers.

Source: app/api/main.py, app/api/auth.py, app/api/permissions.py, app/api/pagination.py, app/api/audit.py
