---
id: ENDPOINT-WHITELIST-LIST
title: GET /api/v1/whitelist
audience: [developer]
sources:
  - app/api/whitelist.py
endpoints: ["GET /api/v1/whitelist"]
screens: [/whitelist]
verified_at_commit: ce362e5
---

# GET /api/v1/whitelist

List whitelist entries (response-protection / detection-suppression).

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

Cursor encodes scope `whitelist`, position keys `("created_at", "id")`; ordering `created_at DESC, id DESC`.

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "kind": "domain",
      "value": "example.com",
      "scope": "exact",
      "purpose": "response_protection",
      "source_id": null,
      "reason": "Known benign corporate domain",
      "owner": { "id": "...", "username": "analyst" },
      "expires_at": "2027-01-15T00:00:00Z",
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z",
      "revoked_at": null,
      "revoked_by": null,
      "revoke_reason": null,
      "revision": 1
    }
  ],
  "next_cursor": null
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Response whitelist (`/whitelist`) via `api.whitelist.list`.

Source: app/api/whitelist.py
