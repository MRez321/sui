---
id: ENDPOINT-ALERTS-LIST
title: GET /api/v1/alerts
audience: [developer]
sources:
  - app/api/alerts.py
endpoints: ["GET /api/v1/alerts"]
screens: [/alerts]
verified_at_commit: ce362e5
---

# GET /api/v1/alerts

List detector alerts with optional filters and cursor-based pagination.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| source_id | UUID | query | Filter by source |
| status | str | query (alias `status`) | Filter by alert status (`open`, `acknowledged`, `closed`) |
| severity | str | query | Filter by severity |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

Filters are combined with AND; omitted filters match all.

## Response

Success shape:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "source_id": "550e8400-e29b-41d4-a716-446655440001",
      "client_id": "550e8400-e29b-41d4-a716-446655440002",
      "kind": "behavioral",
      "rule_id": "rule-dns-spike",
      "rule_version": 3,
      "severity": "high",
      "confidence": 0.92,
      "status": "open",
      "first_seen": "2026-12-28T09:00:00Z",
      "last_seen": "2026-12-28T10:15:00Z",
      "occurrence_count": 47,
      "evidence": {...},
      "score_snapshot": 84,
      "revision": 2,
      "feedback": [...]
    }
  ],
  "next_cursor": "eyJscGFzdF9zZWVuIjoiMjAyNi0xMi0yOFQxMDoxNTowMC4wMDAwMDBaIiwiaWQiOiI1NTBlODQwMC1lMjliLTQxZDQtYzcxNi00NDY2NTU0NDAwMDAifQ=="
}
```

- `next_cursor` is `null` when there are no more items.
- Timestamps are ISO-8601 UTC with `Z` suffix.
- Cursor encodes scope `alerts`, the active filters, and position keys `("last_seen", "id")`; ordering is `last_seen DESC, id DESC`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Alerts (`/alerts`) via `api.alerts.list` with `limit: 100`.

Source: app/api/alerts.py
