---
id: ENDPOINT-CLIENTS-LIST
title: GET /api/v1/clients
audience: [developer]
sources:
  - app/api/clients.py
endpoints: ["GET /api/v1/clients"]
screens: [/clients]
verified_at_commit: ce362e5
---

# GET /api/v1/clients

List observed DNS clients with identity, risk, baseline, and collection health.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| hostname | str | query | Filter by hostname |
| alert_state | str | query | `open`, `closed`, or `none` |
| baseline_readiness | str | query | `ready` or `insufficient` |
| collection_health | str | query | `healthy`, `stale`, `error`, `unknown` |
| score_min | int | query | Minimum risk score (0–1000) |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "source_id": "...",
      "ip_address": "10.0.0.5",
      "hostname": "client.example.com",
      "first_seen": "2026-12-01T00:00:00Z",
      "last_seen": "2026-12-28T09:00:00Z",
      "baseline_readiness": {
        "state": "ready",
        "details": { ... },
        "trained_through": "2026-12-20T00:00:00Z"
      },
      "latest_risk": 320,
      "collection_health": {
        "status": "healthy",
        "seen_at": "2026-12-28T08:00:00Z",
        "last_success_at": "2026-12-28T08:00:00Z",
        "complete_through": "2026-12-27T00:00:00Z",
        "error_code": null
      }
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

- Screen: Clients (`/clients`) inventory via `api.clients.list`.

Source: app/api/clients.py
