---
id: ENDPOINT-DOMAINS-LIST
title: GET /api/v1/domains
audience: [developer]
sources:
  - app/api/domains.py
endpoints: ["GET /api/v1/domains"]
screens: [/domains]
verified_at_commit: ce362e5
---

# GET /api/v1/domains

List DNS domains with optional name filter and cursor pagination.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| name | str | query | Max 253 chars; exact match or ILIKE prefix |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | 1–200 (default 50) |

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "example.com",
      "registrable_domain": "example.com",
      "suffix": "com",
      "is_reverse": false,
      "first_seen": "2026-12-01T00:00:00Z",
      "last_seen": "2026-12-28T09:00:00Z"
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

- Screen: Domains (`/domains`) via `api.domains.list`.

Source: app/api/domains.py
