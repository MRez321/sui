---
id: ENDPOINT-INCIDENTS-LIST
title: GET /api/v1/incidents
audience: [developer]
sources:
  - app/api/incidents.py
endpoints: ["GET /api/v1/incidents"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# GET /api/v1/incidents

List incidents with optional status filter and cursor-based pagination.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| status | str | query (alias `status`) | Filter by incident status (`open`, `investigating`, `closed`) |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "Suspicious DGA wave on host",
      "status": "open",
      "severity": "high",
      "assigned_to": null,
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z",
      "revision": 1,
      "assigned_username": null,
      "alert_ids": [...]
    }
  ],
  "next_cursor": null
}
```

- `next_cursor` is `null` when there are no more items.
- Timestamps ISO-8601 UTC with `Z` suffix.
- Cursor encodes scope `incidents`, active filters, position keys `("created_at", "id")`; ordering `created_at DESC, id DESC`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Incidents (`/incidents`) via `api.incidents.list` with `limit: 100`.

Source: app/api/incidents.py
