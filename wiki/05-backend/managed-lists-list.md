---
id: ENDPOINT-MANAGED-LISTS-LIST
title: GET /api/v1/lists
audience: [developer]
sources:
  - app/api/lists.py (managed lists section)
endpoints: ["GET /api/v1/lists", "GET /api/v1/lists/{list_id}"]
screens: [/managed-lists]
verified_at_commit: ce362e5
---

# Managed lists: list + get

List and retrieve managed intelligence lists (kind `intelligence`).

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

List:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | 1–200 (default 50) |

Get:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| list_id | UUID | path | Managed list id |

## Response

List (success):

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "custom-blocklist",
      "kind": "intelligence",
      "lifecycle_state": "draft",
      "version": 1,
      "source_provenance": "manual",
      "source_url": null,
      "content_hash": "...",
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z"
    }
  ],
  "next_cursor": null
}
```

Get (success): a single managed list view (same shape as a list item, no wrapper).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |
| 404 | not_found | Managed list not found |

## Callers

- Screen: Managed intelligence lists (`/managed-lists`) list rail + detail panel via `api.lists.list|get`.

Source: app/api/lists.py
