---
id: ENDPOINT-EVENTS-LIST
title: GET /api/v1/events
audience: [developer]
sources:
  - app/api/events.py
  - app/api/event_search.py
endpoints: ["GET /api/v1/events"]
screens: [/events]
verified_at_commit: ce362e5
---

# GET /api/v1/events

Search DNS events with a bounded time window and cursor pagination.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| from | datetime | query | Window start (timezone-aware, required) |
| to | datetime | query | Window end (timezone-aware, required) |
| source_id | str | query | Max 36 chars |
| client | str | query | Max 45 chars |
| domain | str | query | Max 253 chars |
| domain_prefix | str | query | Max 253 chars |
| type | str | query | Max 16 chars |
| status | str | query | Max 16 chars |
| reply | str | query | Max 16 chars |
| risk_min | int | query | 0–1000 |
| sort | str | query | Max 16 chars |
| direction | str | query | Max 4 chars |
| cursor | str | query | Cursor from previous page |
| limit | int | query | 1–200 (default DEFAULT_LIMIT) |

## Response

Success: `{"items": [...], "next_cursor": null}`; each item is a DNS event row.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_time_range | Timestamps missing timezone, range non-positive, or > 30 days |
| 400 | invalid_query | Invalid sort/direction/limit or filter value |
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Events (`/events`) via `api.events.list`.

Source: app/api/events.py
