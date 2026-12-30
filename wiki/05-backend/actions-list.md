---
id: ENDPOINT-ACTIONS-LIST
title: GET /api/v1/actions
audience: [developer]
sources:
  - app/api/actions.py
endpoints: ["GET /api/v1/actions"]
screens: [/actions]
verified_at_commit: ce362e5
---

# GET /api/v1/actions

List response-action proposals. Read-only for all authenticated principals.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| state | str | query | Filter by action state (queued/approved/rejected/rollback_pending/…) |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

Cursor encodes scope `actions`, filters `{"state": state_filter}`, position keys `("proposed_at", "id")`; ordering `proposed_at DESC, id DESC`.

## Response

Success:

```json
{
  "items": [
    {
      "id": "...",
      "source_id": "...",
      "kind": "block_domain",
      "target": "malicious.test",
      "mode": "live",
      "state": "queued",
      "ttl_seconds": 3600,
      "evidence": {...},
      "revision": 1,
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z"
    }
  ],
  "next_cursor": null,
  "response_policy": { ... }
}
```

- Each item is a full `action_view` including policy revision, evidence, attempts, and ownership summary.
- `response_policy` is the current response policy (`current_response_policy`).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Response actions (`/actions`) via `api.actions.list`.

Source: app/api/actions.py, app/api/response_workflows.py
