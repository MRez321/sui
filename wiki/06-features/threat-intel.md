---
id: FEAT-THREAT-INTEL
title: Threat intelligence feeds and indicators
audience: [user, developer]
sources:
  - ui/src/components/DomainsThreatIntelView.tsx
  - app/api/threat_intel.py
endpoints: ["GET /api/v1/feeds", "GET /api/v1/threat-intel"]
screens: [/threat-intel]
verified_at_commit: ce362e5
---

# Threat intelligence feeds and indicators

What it is: read-only feed status listing and indicator listing (kind, value, canonical, scope, confidence, severity, first/last seen, expiry, revocation, provenance).

## User journey

1. Open Intelligence → Threat intel. Feeds load via `GET /api/v1/feeds` (no pagination); each feed shows latest run status via LATERAL join to feed_runs.
2. Indicators load via `GET /api/v1/threat-intel` with optional feed_id/kind/value filters, cursor-paginated on `(last_refreshed_at, id)` descending.
3. Page through indicators using `next_cursor`.

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant T as DomainsThreatIntelView
    participant API as FastAPI /api/v1
    participant DB as PostgreSQL (feeds, feed_runs, indicators)

    U->>T: Open threat intel page
    T->>API: GET /api/v1/feeds
    API->>DB: SELECT feeds LEFT JOIN LATERAL latest feed_run ORDER BY name, id
    DB-->>API: rows
    API-->>T: {items}
    T-->>U: feeds table

    T->>API: GET /api/v1/threat-intel {feed_id?, kind?, value?, cursor?, limit}
    API->>DB: SELECT indicators WHERE filters ORDER BY last_refreshed_at DESC, id DESC LIMIT limit+1
    DB-->>API: rows
    API-->>T: {items, next_cursor}
    T-->>U: indicators table
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /threat-intel |
| Endpoints | GET /api/v1/feeds, GET /api/v1/threat-intel |
| Models | Feed, FeedRun, Indicator |

## Permissions

- Read: any authenticated principal.

## Limits & edge cases

- Cursor invalid → 400 `invalid_cursor`.
- Filter value max lengths enforced by FastAPI query param validation.

Source: ui/src/components/DomainsThreatIntelView.tsx, app/api/threat_intel.py
