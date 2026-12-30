---
id: FEAT-EVENT-SEARCH
title: Event search
audience: [user, developer]
sources:
  - ui/src/components/EventsView.tsx
  - app/api/events.py
  - app/api/event_search.py
endpoints: ["GET /api/v1/events", "GET /api/v1/events/export", "GET /api/v1/events/page", "GET /api/v1/events/count"]
screens: [/events]
verified_at_commit: ce362e5
---

# Event search

What it is: bounded, filterable DNS event search across all clients, with cursor/page pagination, sorting, CSV export, and count.

## User journey

1. Open Investigate → Events. Set the time window (`from`/`to`, timezone-aware, positive, ≤ 30 days) and optional filters (source_id, client, domain, domain_prefix, type, status, reply, risk_min).
2. Results load via `GET /api/v1/events` (cursor-paginated) or `GET /api/v1/events/page` (page-based), sorted by the selected column/direction.
3. Use `GET /api/v1/events/count` for the total matching count.
4. Export matching events via `GET /api/v1/events/export` → CSV download (`events.csv`) with formula-injection protection.

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant E as EventsView
    participant API as FastAPI /api/v1/events
    participant S as event_search
    participant DB as PostgreSQL (dns_events)

    U->>E: Set time window + filters
    E->>API: GET /api/v1/events {from, to, filters, sort, cursor}
    API->>S: search_events(engine, filters, sort, cursor, limit)
    S->>DB: bounded window query
    DB-->>S: event rows
    S-->>API: {items, next_cursor}
    API-->>E: events page
    E-->>U: events table

    U->>E: Export CSV
    E->>API: GET /api/v1/events/export {same filters}
    API->>S: iter_export_rows(engine, filters)
    S->>DB: stream rows
    DB-->>S: rows
    S-->>API: csv body
    API-->>E: text/csv attachment
    E-->>U: file download events.csv
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /events |
| Endpoints | GET /api/v1/events{,/export,/page,/count} |
| Models | DnsEvent |

## Permissions

- All event endpoints: any authenticated principal (read-only).

## Limits & edge cases

- Time window: timestamps timezone-aware; range positive; max 30 days → 400 `invalid_time_range`.
- Cursor invalid → 400 `invalid_cursor`; page/page_size invalid → 400 `invalid_query`.
- Export bound exceeded → 400 `export_bound_exceeded`.
- CSV cells starting with `= + - @ tab CR LF` quoted with `'`.

Source: ui/src/components/EventsView.tsx, app/api/events.py, app/api/event_search.py
