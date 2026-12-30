---
id: SCREEN-EVENTS
title: Events
audience: [user]
sources:
  - ui/src/components/EventsView.tsx
  - app/api/events.py
  - app/api/event_search.py
endpoints: ["GET /api/v1/events", "GET /api/v1/events/export", "GET /api/v1/events/page", "GET /api/v1/events/count"]
screens: [/events]
verified_at_commit: ce362e5
---

# Events

Global DNS event query with bounded time windows, filtering, sorting, cursor/page-based pagination, and CSV export.

## How to get there

Navigate from Investigate → Events in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Events" title with subtitle (DNS events across all clients) plus Refresh button.
- **Time window**: `from`/`to` datetime inputs (required, timezone-aware; range positive, max 30 days).
- **Filters**: source_id, client, domain, domain_prefix, type, status, reply, risk_min.
- **Sort/direction**: sortable columns with direction toggle.
- **Results table**: cursor-paginated events table; page-based alternative (`/page`) with `page`/`page_size`.
- **Export**: `Export CSV` button → `GET /api/v1/events/export` with the same filters; CSV with formula-injection protection.
- **Count**: `GET /api/v1/events/count` returns total matching count.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| From/To inputs | datetime-local | required, timezone-aware, positive, ≤ 30 days | Bounds the event query |
| Filters (source/client/domain/…) | text/select | length bounded (36–253 chars) | Filters the event query |
| Sort/direction | select | validated enum | Orders results |
| Refresh button | button | disabled while loading | Reloads events |
| Export CSV | button | same filter validation | GET .../export; file download events.csv |
| Pagination controls | buttons/page | page ≥ 1, page_size 1–200 | Page-based results |

## States

- Empty: no matching events table message.
- Loading: `LoadingRows` placeholder rows.
- Error: `ErrorBanner` with retry above the table.

## Under the hood

- List: `GET /api/v1/events` with `from`/`to` (bounded window via `bounded_time_window`), filters (source_id, client, domain, domain_prefix, type, status, reply, risk_min), sort/direction validation, cursor pagination via `search_events`. Cursor invalid → 400 `invalid_cursor`.
- Page: `GET /api/v1/events/page` same filters + `page`/`page_size` via `search_page`.
- Count: `GET /api/v1/events/count` same filters via `count_events`.
- Export: `GET /api/v1/events/export` same filters via `iter_export_rows`; CSV with formula-injection protection; exceeds bound → 400 `export_bound_exceeded`.
- All endpoints enforce timezone-aware timestamps and ≤ 30-day windows → 400 `invalid_time_range`.

## Edge cases

- Missing/invalid time range → 400 `invalid_time_range`.
- Invalid sort/direction/page → 400 `invalid_query`.
- Invalid cursor → 400 `invalid_cursor`.
- Export bound exceeded → 400 `export_bound_exceeded`.

## Related

- Feature: [event search](../06-features/event-search.md)
- API endpoints: [GET /api/v1/events](../05-backend/events-list.md), [GET /api/v1/events/export](../05-backend/events-export.md), [GET /api/v1/events/page](../05-backend/events-page.md), [GET /api/v1/events/count](../05-backend/events-count.md)

Source: ui/src/components/EventsView.tsx, app/api/events.py, app/api/event_search.py
