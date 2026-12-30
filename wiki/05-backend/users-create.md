---
id: ENDPOINT-USERS-CREATE
title: POST /api/v1/users
audience: [developer]
sources:
  - app/api/users.py
endpoints: ["POST /api/v1/users"]
screens: [/users]
verified_at_commit: ce362e5
---

# POST /api/v1/users

Create a local user account. Admin-only mutation.

## Auth / role

Requires `admin` principal via `require_admin` (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| username | string | yes | 3–64 characters |
| password | string | yes | 12–1024 characters |
| role | "admin" \| "operator" | yes | User role |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "analyst",
  "role": "operator",
  "active": true,
  "revision": 1
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 409 | username_conflict | Username already exists |
| 422 | validation_failed | Invalid username/password/role |

## Side effects

- Inserts `users` row (active=true, revision=1) with argon2id password hash and normalized username.
- Audit log entry written via `write_audit` with operation `user.create`, target `user/{id}`, details `{role}`.

## Callers

- Screen: Users (`/users`) create user modal via `api.users.create`.

Source: app/api/users.py
