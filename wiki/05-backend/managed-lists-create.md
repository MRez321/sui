---
id: ENDPOINT-MANAGED-LISTS-CREATE
title: POST /api/v1/lists
audience: [developer]
sources:
  - app/api/lists.py (managed lists section)
endpoints: ["POST /api/v1/lists"]
screens: [/managed-lists]
verified_at_commit: ce362e5
---

# POST /api/v1/lists

Create a managed intelligence list draft. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via `X-CSRF-Token`.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| name | string | yes | List name |
| source_provenance | string | yes | Source provenance |
| source_url | string | no | Optional source URL |
| reason | string | yes | 3–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201): managed list view (kind `intelligence`, draft state).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 422 | validation_failed | Invalid name/provenance/url/reason |

## Side effects

- Inserts a `list_revisions` row (kind `intelligence`, draft state).
- Audit log entry written via `write_audit`.

## Callers

- Screen: Managed intelligence lists (`/managed-lists`) New list via `api.lists.create`.

Source: app/api/lists.py
