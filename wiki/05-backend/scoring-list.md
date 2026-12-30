---
id: ENDPOINT-SCORING-LIST
title: GET /api/v1/scoring/revisions
audience: [developer]
sources:
  - app/api/scoring.py
endpoints: ["GET /api/v1/scoring/revisions"]
screens: [/scoring]
verified_at_commit: ce362e5
---

# GET /api/v1/scoring/revisions

List scoring revisions (kind `scoring`).

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| state | str | query | Filter by lifecycle state |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

Cursor encodes scope `scoring_revisions`, filters `{"state": state}`, position keys `("version",)`; ordering `version DESC`.

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "version": 2,
      "content_hash": "...",
      "payload": { ... },
      "lifecycle_state": "active",
      "created_by": "...",
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z",
      "activated_at": "2026-12-28T09:05:00Z",
      "archived_at": null,
      "lifecycle_reason": null,
      "edit_revision": 1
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

- Screen: Scoring revisions (`/scoring`) via `api.scoring.listRevisions`.

Source: app/api/scoring.py
