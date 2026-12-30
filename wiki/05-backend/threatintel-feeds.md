---
id: ENDPOINT-THREATINTEL-FEEDS
title: GET /api/v1/feeds
audience: [developer]
sources:
  - app/api/threat_intel.py
endpoints: ["GET /api/v1/feeds"]
screens: [/threat-intel]
verified_at_commit: ce362e5
---

# GET /api/v1/feeds

List threat intelligence feeds with latest run status.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

No query parameters.

## Response

Success: `{"items": [...], "next_cursor": null}`; each item:

| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Feed id |
| name | string | Feed name |
| kind | string | Feed kind |
| refresh_interval_seconds | int | Refresh interval |
| timeout_seconds | int | Timeout |
| max_records | int | Max records |
| tls_verify | bool | TLS verify |
| supports_conditional_requests | bool | Conditional requests |
| capabilities | object | Feed capabilities |
| verified_at | datetime | Last verification |
| created_at | datetime | Creation time |
| last_status | string | Latest run status |
| last_finished_at | datetime | Latest run finish |
| last_record_count | int | Latest run record count |
| last_error_code | string | Latest run error code |

Timestamps ISO-8601 with `Z` suffix.

## Error cases

None (read-only, no pagination).

## Callers

- Screen: Threat intel (`/threat-intel`) feeds table via `api.threatIntel.listFeeds`.

Source: app/api/threat_intel.py
