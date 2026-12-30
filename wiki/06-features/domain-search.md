---
id: FEAT-DOMAIN-SEARCH
title: Domain search
audience: [user, developer]
sources:
  - ui/src/components/DomainsThreatIntelView.tsx
  - app/api/domains.py
endpoints: ["GET /api/v1/domains"]
screens: [/domains]
verified_at_commit: ce362e5
---

# Domain search

What it is: read-only DNS domain listing with exact/prefix name search and cursor pagination.

## User journey

1. Open Investigate → Domains. Optionally enter a domain name filter (exact or prefix match, max 253 chars).
2. Results load via `GET /api/v1/domains`, cursor-paginated, ordered by name then id ascending.
3. Page through results using `next_cursor`.

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant D as DomainsThreatIntelView
    participant API as FastAPI /api/v1/domains
    participant DB as PostgreSQL (domains)

    U->>D: Open domains page; optional name filter
    D->>API: GET /api/v1/domains {name?, cursor?, limit}
    API->>DB: SELECT domains WHERE name filter ORDER BY name, id LIMIT limit+1
    DB-->>API: rows
    API-->>D: {items, next_cursor}
    D-->>U: domain table
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /domains |
| Endpoints | GET /api/v1/domains |
| Models | Domain |

## Permissions

- Read: any authenticated principal.

## Limits & edge cases

- Name filter max 253 chars; invalid cursor → 400 `invalid_cursor`.

Source: ui/src/components/DomainsThreatIntelView.tsx, app/api/domains.py
