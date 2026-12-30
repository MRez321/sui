---
id: ENDPOINT-CLIENTS-SUBRESOURCES
title: GET /api/v1/clients/{client_id}/{summary|events|risk|metrics|alerts|domains|timeline}
audience: [developer]
sources:
  - app/api/clients.py
endpoints: ["GET /api/v1/clients/{client_id}/summary", "GET /api/v1/clients/{client_id}/events", "GET /api/v1/clients/{client_id}/risk", "GET /api/v1/clients/{client_id}/metrics", "GET /api/v1/clients/{client_id}/alerts", "GET /api/v1/clients/{client_id}/domains", "GET /api/v1/clients/{client_id}/timeline"]
screens: [/clients]
verified_at_commit: ce362e5
---

# Client sub-resource endpoints

Per-client reads for summary, events, risk history, metrics, alerts, domains, and timeline.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| client_id | UUID | Client id |

Query parameters (where applicable):

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| from | datetime | query | Window start (timezone-aware) |
| to | datetime | query | Window end (timezone-aware) |
| limit | int | query | Page size, 1–200 (default 50) |
| cursor | str | query | Cursor from a previous page |

All time-window endpoints enforce: timestamps timezone-aware, range positive, max 30 days.

## Response

Each sub-resource returns `{"items": [...], "next_cursor": null}` except summary which returns a flat object. Shape varies per endpoint; see UI consumers (`api.clients.summary|events|risk|metrics|alerts|domains|timeline`).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_time_range | Timestamps missing timezone, range non-positive, or > 30 days |
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Clients (`/clients`) detail panel tabs via `api.clients.summary|events|risk|metrics|alerts|domains|timeline`.

Source: app/api/clients.py
