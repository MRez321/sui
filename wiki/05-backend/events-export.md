---
id: ENDPOINT-EVENTS-EXPORT
title: GET /api/v1/events/export
audience: [developer]
sources:
  - app/api/events.py
endpoints: ["GET /api/v1/events/export"]
screens: [/events]
verified_at_commit: ce362e5
---

# GET /api/v1/events/export

Export DNS events as CSV.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

Same filter/query parameters as `GET /api/v1/events` (from, to, source_id, client, domain, domain_prefix, type, status, reply, risk_min, sort, direction). No limit/cursor — streams all matching rows.

## Response

CSV (`text/csv; charset=utf-8`) with `Content-Disposition: attachment; filename="events.csv"`. Columns:

| Column |
|--------|
| query_time |
| event_key |
| source_id |
| client_id |
| client_ip |
| domain |
| query_type |
| query_status |
| reply_kind |
| processing_ms |

Cells starting with `= + - @ tab CR LF` are prefix-quoted with `'` (formula-injection protection).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_time_range | Timestamps missing timezone, range non-positive, or > 30 days |
| 400 | invalid_query | Invalid sort/direction or filter value |
| 400 | export_bound_exceeded | Export row bound exceeded |

## Callers

- Screen: Events (`/events`) Export CSV via `api.events.export`.

Source: app/api/events.py
