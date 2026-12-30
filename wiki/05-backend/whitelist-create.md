---
id: ENDPOINT-WHITELIST-CREATE
title: POST /api/v1/whitelist
audience: [developer]
sources:
  - app/api/whitelist.py
endpoints: ["POST /api/v1/whitelist"]
screens: [/whitelist]
verified_at_commit: ce362e5
---

# POST /api/v1/whitelist

Create a whitelist entry. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| kind | string | yes | `domain` or `ip` |
| value | string | yes | 1–253 characters |
| scope | string | yes | e.g. `exact`, `subtree`, `cidr` |
| purpose | string | yes | `response_protection` or `detection_suppression` |
| source_id | UUID | no | Optional owning source |
| reason | string | yes | 3–1000 characters |
| expires_at | datetime | no | Must be timezone-aware and in the future |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201): the whitelist entry item (same shape as list items).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 409 | scope_conflict | An active whitelist entry already covers this scope |
| 422 | validation_failed | Invalid purpose, value/scope, source, or expiry |

## Side effects

- Inserts `whitelist_entries` row with `revision=1`, `active=true`, owner = current principal.
- Audit log entry written via `write_audit` with operation `whitelist.create`, target `whitelist_entry/{id}`, details `{kind, scope, purpose, reason}`.

## Callers

- Screen: Response whitelist (`/whitelist`) add entry via `api.whitelist.create`.

Source: app/api/whitelist.py
