---
id: ENDPOINT-EVENTS-COUNT
title: GET /api/v1/events/count
audience: [developer]
sources:
  - app/api/events.py
endpoints: ["GET /api/v1/events/count"]
screens: [/events]
verified_at_commit: ce362e5
---

# GET /api/v1/events/count

Count DNS events matching filters.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

Same filter/query parameters as `GET /api/v1/events` (from, to, source_id, client, domain, domain_prefix, type, status, reply, risk_min). No pagination.

## Response

`{"count": int}`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_time_range | Timestamps missing timezone, range non-positive, or > 30 days |
| 400 | invalid_query | Invalid sort/direction or filter value |

## Callers

- Screen: Events (`/events`) total count via `api.events.count`.

Source: app/api/events.py
