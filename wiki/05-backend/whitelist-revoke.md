---
id: ENDPOINT-WHITELIST-DELETE
title: DELETE /api/v1/whitelist/{entry_id}
audience: [developer]
sources:
  - app/api/whitelist.py
endpoints: ["DELETE /api/v1/whitelist/{entry_id}"]
screens: [/whitelist]
verified_at_commit: ce362e5
---

# DELETE /api/v1/whitelist/{entry_id}

Revoke (soft-delete) a whitelist entry. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| entry_id | UUID | Whitelist entry id |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| revision | int | yes | Expected current entry revision (optimistic lock) |
| reason | string | yes | 3–1000 characters |

## Response

No content (204).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | whitelist_not_found | Whitelist entry was not found |
| 409 | revision_conflict | Stale whitelist revision |
| 409 | state_conflict | Whitelist entry is already revoked |
| 422 | validation_failed | Invalid revision or reason |

## Side effects

- Sets `revoked_at`, `revoked_by`, `revoke_reason`, `updated_at`; increments `revision`.
- Audit log entry written via `write_audit` with operation `whitelist.revoke`, target `whitelist_entry/{id}`, details `{reason}`.

## Callers

- Screen: Response whitelist (`/whitelist`) Revoke row action via `api.whitelist.revoke`.

Source: app/api/whitelist.py
