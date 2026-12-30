---
id: ENDPOINT-EVENTS-PAGE
title: GET /api/v1/events/page
audience: [developer]
sources:
  - app/api/events.py
endpoints: ["GET /api/v1/events/page"]
screens: [/events]
verified_at_commit: ce362e5
---

# GET /api/v1/events/page

Page-based DNS event search (alternative to cursor pagination).

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

Same filters as `GET /api/v1/events` plus:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| page | int | query | 1+ (default 1) |
| page_size | int | query | 1–200 (default DEFAULT_LIMIT) |

## Response

Success: page object with items and pagination metadata via `search_page`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_time_range | Timestamps missing timezone, range non-positive, or > 30 days |
| 400 | invalid_query | Invalid sort/direction/page/page_size or filter value |

## Callers

- Screen: Events (`/events`) page-based results via `api.events.page`.

Source: app/api/events.py
