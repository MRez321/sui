---
id: ENDPOINT-SETTINGS-PATCH
title: PATCH /api/v1/settings
audience: [developer]
sources:
  - app/api/settings.py
endpoints: ["PATCH /api/v1/settings"]
screens: [/settings]
verified_at_commit: ce362e5
---

# PATCH /api/v1/settings

Propose a new settings revision with editable baseline parameters. Admin-only mutation.

## Auth / role

Requires `admin` principal via `require_admin` (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| changes | object | yes | Non-empty map of setting key → int value |
| revision | int | yes | Expected current settings revision for optimistic locking |
| reason | string | yes | 1–1000 characters |

Body rejects extra fields (`extra="forbid"`).

Editable settings (`EDITABLE_SETTINGS`) with (min, max) bounds:

| Key | Min | Max |
|-----|-----|-----|
| baseline.days | 1 | 30 |
| baseline.minimum_complete_days | 1 | 30 |
| baseline.minimum_events | 1 | None |

## Response

Accepted (202):

```json
{
  "revision": 3,
  "status": "pending",
  "activated": False
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 409 | revision_conflict | Stale settings revision |
| 422 | validation_failed | No changes, unknown key, or invalid value |

## Side effects

- Inserts a new `config_revisions` row (kind `settings`, version = current + 1) with `content_hash` = sha256 of sorted JSON payload; `activated_at` stays null (status `pending`).
- Audit log entry written via `write_audit` with operation `settings.propose`, target `config_revision/{id}`, details `{reason, keys}`.

## Callers

- Screen: Baseline settings (`/settings`) Save settings via `api.settings.patch`.

Source: app/api/settings.py
