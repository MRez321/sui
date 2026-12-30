---
id: ENDPOINT-USERS-PATCH
title: PATCH /api/v1/users/{user_id}
audience: [developer]
sources:
  - app/api/users.py
endpoints: ["PATCH /api/v1/users/{user_id}"]
screens: [/users]
verified_at_commit: ce362e5
---

# PATCH /api/v1/users/{user_id}

Update a user's role, active status, and/or password. Admin-only mutation. Changing any field revokes the user's sessions.

## Auth / role

Requires `admin` principal via `require_admin` (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| user_id | UUID | Target user |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| role | "admin" \| "operator" | optional | New role; omitted keeps current |
| active | boolean | optional | New active status; omitted keeps current |
| password | string | optional | New password, 12–1024 characters; omitted keeps current |
| reason | string | yes | 1–1000 characters |

At least one of role/active/password must be provided. Body rejects extra fields (`extra="forbid"`).

## Response

Success:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "analyst",
  "role": "operator",
  "active": false,
  "revision": 2
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | user_not_found | User was not found |
| 409 | last_admin_protected | The last active administrator cannot be changed |
| 422 | validation_failed | No field to change, or invalid value |

## Side effects

- Updates `users` role/active/password_hash, `updated_at`, increments `revision`.
- Revokes the user's existing sessions (`UPDATE sessions SET revoked_at WHERE user_id = ... AND revoked_at IS NULL`).
- Last active admin protection: deactivating or demoting the sole active admin → 409 `last_admin_protected`.
- Audit log entry written via `write_audit` with operation `user.update`, target `user/{id}`, details `{reason, role_changed, active_changed, credential_changed}`.

## Callers

- Screen: Users (`/users`) Deactivate/Activate row action via `api.users.update`.

Source: app/api/users.py
