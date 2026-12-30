---
id: ENDPOINT-DYNAMIC-LISTS-LIST
title: GET /api/v1/lists/dynamic
audience: [developer]
sources:
  - app/api/lists.py (dynamic lists section)
endpoints: ["GET /api/v1/lists/dynamic", "GET /api/v1/lists/dynamic/{list_id}"]
screens: [/dynamic-lists]
verified_at_commit: ce362e5
---

# Dynamic lists: list + get

List and retrieve dynamic client lists (kind `client_list`).

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

List:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

Get:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| list_id | UUID | path | Dynamic list id |

## Response

List (success):

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "suspicious-high-score-clients",
      "kind": "client_list",
      "state": "active",
      "schedule_cron": "*/15 * * * *",
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z"
    }
  ],
  "next_cursor": null
}
```

Get (success): a single dynamic list view (same shape as a list item, no wrapper).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |
| 404 | not_found | Dynamic list not found |

## Callers

- Screen: Dynamic client lists (`/dynamic-lists`) list rail + detail panel via `api.dynamicLists.list|get`.

Source: app/api/lists.py
