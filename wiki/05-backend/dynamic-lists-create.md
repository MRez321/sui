---
id: ENDPOINT-DYNAMIC-LISTS-CREATE
title: POST /api/v1/lists/dynamic
audience: [developer]
sources:
  - app/api/lists.py (dynamic lists section)
endpoints: ["POST /api/v1/lists/dynamic"]
screens: [/dynamic-lists]
verified_at_commit: ce362e5
---

# POST /api/v1/lists/dynamic

Create a dynamic client list. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via `X-CSRF-Token`.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | yes | List name |
| kind | string | yes | `client_list` |
| schedule_cron | string | yes | Cron expression (default `*/15 * * * *`) |
| reason | string | yes | 3–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201): dynamic list view (same shape as list item).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 422 | validation_failed | Invalid name/kind/cron/reason |

## Side effects

- Inserts dynamic list row (kind `client_list`, draft state).
- Audit log entry written via `write_audit`.

## Callers

- Screen: Dynamic client lists (`/dynamic-lists`) New dynamic list via `api.dynamicLists.create`.

Source: app/api/lists.py
