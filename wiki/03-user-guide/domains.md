---
id: SCREEN-DOMAINS
title: Domains
audience: [user]
sources:
  - ui/src/components/DomainsThreatIntelView.tsx (domains tab)
  - app/api/domains.py
endpoints: ["GET /api/v1/domains"]
screens: [/domains]
verified_at_commit: ce362e5
---

# Domains

List and search observed DNS domains with registrable domain, suffix, reverse flag, and first/last seen timestamps.

## How to get there

Navigate from Investigate → Domains in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Domains" title plus Refresh button and optional name search input.
- **Results table**: cursor-paginated domain table with columns Domain, Registrable domain, Suffix, Reverse, First seen, Last seen.
- Name filter: `name` query param supports exact match or ILIKE prefix (`name%`).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Name input | text | max 253 chars | Filters domains by exact/prefix name |
| Refresh button | button | disabled while loading | Reloads domains via GET /api/v1/domains |
| Pagination | cursor | via next_cursor | Pages results |

## States

- Empty: no matching domains table message.
- Loading: `LoadingRows` placeholder rows.
- Error: `ErrorBanner` with retry above the table.

## Under the hood

- List: `GET /api/v1/domains` with optional `name` filter (exact or ILIKE prefix), cursor pagination on `("name", "id")` ordering `name ASC, id ASC`. Cursor invalid → 400 `invalid_cursor`.

## Edge cases

- Invalid cursor → 400 `invalid_cursor`.
- Name filter max 253 chars.

## Related

- Feature: [domain search](../06-features/domain-search.md)
- API endpoint: [GET /api/v1/domains](../05-backend/domains-list.md)

Source: ui/src/components/DomainsThreatIntelView.tsx, app/api/domains.py
