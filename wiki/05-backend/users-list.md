---
id: ENDPOINT-USERS-LIST
title: GET /api/v1/users
audience: [developer]
sources:
  - app/api/users.py
endpoints: ["GET /api/v1/users"]
screens: [/users]
verified_at_commit: ce362e5
---

# GET /api/v1/users

List users (admin only).

## Auth / role

Requires `admin` principal via `require_admin` (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "analyst",
      "role": "operator",
      "active": true,
      "revision": 1
    }
  ],
  "next_cursor": null
}
```

- Cursor encodes scope `users`, position keys `("username", "id")`; ordering `username, id` ASC.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Users (`/users`) via `api.users.list` with `limit: 100`.

Source: app/api/users.py
